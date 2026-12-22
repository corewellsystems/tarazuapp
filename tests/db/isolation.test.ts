import { eq, sql } from "drizzle-orm";
import { afterAll, describe, expect, test } from "vitest";
import { uuidv7 } from "uuidv7";
import { db, pool, poolFor } from "@/server/db/client";
import { branches, businesses, categories } from "@/server/db/schema";
import { withBusiness, type BusinessDb } from "@/server/db/with-business";

const platform = poolFor(process.env.DATABASE_PLATFORM_URL);
afterAll(() => Promise.all([pool.end(), platform.end()]));

const shopA = uuidv7();
const shopB = uuidv7();
const refused = "42501"; // PostgreSQL's code for "permission denied"

/** Runs as shop A, with a saved shop, branch and category, then undoes everything. */
async function asShopA(work: (tx: BusinessDb) => Promise<void>) {
  const undo = new Error("undo");
  const run = withBusiness(shopA, async (tx) => {
    const own = { businessId: shopA };
    await tx.insert(businesses).values({
      id: shopA,
      code: `test-${shopA}`,
      name: "Shop A",
      kind: "general",
      phone: "03001234567",
      city: "Karachi",
    });
    await tx.insert(branches).values({ ...own, id: uuidv7(), name: "Main" });
    await tx.insert(categories).values({ ...own, id: uuidv7(), name: "Drinks" });
    await work(tx);
    throw undo;
  });
  await run.catch((error) => {
    if (error !== undo) throw error;
  });
}

const becomeShopB = (tx: BusinessDb) => tx.execute(sql`select set_config('app.business_id', ${shopB}, true)`);

describe("one shop can never reach another shop's data", () => {
  test("a shop sees its own data", () =>
    asShopA(async (tx) => {
      expect(await tx.select().from(businesses)).toHaveLength(1);
      expect(await tx.select().from(branches)).toHaveLength(1);
      expect(await tx.select().from(categories)).toHaveLength(1);
    }));

  test("another shop cannot read it, even by asking for its ID", () =>
    asShopA(async (tx) => {
      await becomeShopB(tx);
      expect(await tx.select().from(businesses).where(eq(businesses.id, shopA))).toEqual([]);
      expect(await tx.select().from(branches).where(eq(branches.businessId, shopA))).toEqual([]);
    }));

  test("another shop cannot change or delete it", () =>
    asShopA(async (tx) => {
      await becomeShopB(tx);
      const changed = await tx.update(branches).set({ name: "Hacked" }).where(eq(branches.businessId, shopA));
      const deleted = await tx.delete(categories).where(eq(categories.businessId, shopA));
      expect([changed.rowCount, deleted.rowCount]).toEqual([0, 0]);
    }));

  test("another shop cannot add data to it", () =>
    asShopA(async (tx) => {
      await becomeShopB(tx);
      const add = tx.transaction((inner) => inner.insert(branches).values({ id: uuidv7(), businessId: shopA, name: "Fake" }));
      await expect(add).rejects.toMatchObject({ cause: { code: refused } });
    }));

  test("without a business, nothing is visible", async () => {
    expect(await db.select().from(businesses)).toEqual([]);
    expect(await db.select().from(branches)).toEqual([]);
  });

  test("the business does not stay on the connection afterwards", async () => {
    await withBusiness(shopA, async () => {});
    const { rows } = await db.execute(sql`select current_business_id() as id`);
    expect(rows).toEqual([{ id: null }]);
  });
});

describe("the database itself refuses", () => {
  test.each([
    ["changing a saved bill", sql`update sales set grand_total = 0`],
    ["deleting a saved bill", sql`delete from sales`],
    ["changing a bill's items", sql`update sale_items set total = 0`],
    ["changing a payment", sql`update payments set amount = 1`],
    ["rewriting the activity log", sql`update audit_log set action = 'nothing'`],
    ["a shop giving itself a plan", sql`insert into subscriptions (id) values (gen_random_uuid())`],
    ["a shop touching our reminders", sql`delete from plan_reminders`],
    ["a shop lifting its own suspension", sql`update businesses set suspended_at = null`],
  ])("%s", async (_what, query) => {
    await expect(db.execute(query)).rejects.toMatchObject({ cause: { code: refused } });
  });

  test("making yourself a Corewell admin", async () => {
    const id = uuidv7();
    const add = db.execute(sql`
      insert into auth.users (id, name, email, is_platform_admin) values (${id}, 'x', ${`${id}@example.com`}, true)
    `);
    await expect(add).rejects.toMatchObject({ cause: { message: expect.stringContaining("only made by Corewell") } });
  });

  test.each(["sales", "sale_items", "parties", "payments", "items", "purchases", "audit_log"])(
    "the admin panel reading %s",
    async (table) => {
      await expect(platform.query(`select 1 from ${table}`)).rejects.toMatchObject({ code: refused });
    },
  );
});

test("every table is protected", async () => {
  const { rows } = await db.execute(sql`
    select c.relname from pg_class c
    where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p')
      and not (c.relrowsecurity and exists (select 1 from pg_policy p where p.polrelid = c.oid))
  `);
  expect(rows).toEqual([]);
});

test("every view follows the same protection", async () => {
  const { rows } = await db.execute(sql`
    select relname from pg_class
    where relnamespace = 'public'::regnamespace and relkind = 'v'
      and not coalesce('security_invoker=true' = any (reloptions), false)
  `);
  expect(rows).toEqual([]);
});

test("the app's database role cannot skip the protection", async () => {
  const { rows } = await db.execute(sql`
    select rolsuper, rolbypassrls from pg_roles where rolname = current_user
  `);
  expect(rows).toEqual([{ rolsuper: false, rolbypassrls: false }]);
});
