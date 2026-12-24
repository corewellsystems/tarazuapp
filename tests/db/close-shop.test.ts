import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { uuidv7 } from "uuidv7";
import { loadContext } from "@/server/auth/context";
import { poolFor } from "@/server/db/client";
import { readPicture, savePicture } from "@/server/files";
import { deleteShop, shopsToDelete } from "@/server/platform/closed-shops";
import { dueReminders } from "@/server/platform/reminders";
import { closeShop, reopenShop } from "@/server/services/close-shop";
import { makeSale } from "@/server/services/sales";
import { addStaff } from "@/server/services/staff";
import { findStore, saveStore, storeInput } from "@/server/services/store";
import { makeDemo, one, openTestShop, removeTestShop, rupees, type TestShop } from "./shop";

const admin = poolFor(process.env.DATABASE_ADMIN_URL);
const platform = poolFor(process.env.DATABASE_PLATFORM_URL);
const code = (expected: string) => expect.objectContaining({ code: expected });
const slug = `closing-${uuidv7().slice(-8)}`;
let shop: TestShop;

const closedDaysAgo = (id: string, days: number) => admin.query("update businesses set closed_at = now() - make_interval(days => $2) where id = $1", [id, days]);
const count = async (sql: string, value: string) => Number((await admin.query(sql, [value])).rows[0].count);

beforeAll(async () => {
  shop = await openTestShop();
  const item = await shop.addItem({ salePrice: rupees(50) });
  await makeSale(shop.context, {
    id: uuidv7(),
    lines: [{ itemId: item, packId: null, quantity: one, unitPrice: rupees(50), discount: null }],
    discount: null,
    charges: 0,
    partyId: null,
    payments: [{ methodId: shop.cash, amount: rupees(50) }],
    dueOn: null,
    note: null,
    soldAt: new Date(),
    replacesId: null,
    offlineCode: null,
    overLimit: false,
  });
  await saveStore(shop.context, storeInput.parse({ slug, name: "Closing", tagline: null, about: null, colour: "#14683c", logoKey: null, bannerKey: null, isOpen: true, deliveryFee: 0, freeDeliveryFrom: null, minimumOrder: 0, cities: null, whatsapp: "03001234567", notice: null }));
  await addStaff(shop.context, { name: "Ali", username: `ali${uuidv7().slice(-6)}`, password: "a-long-password-42", role: "cashier", permissions: null, branchIds: null });
});
afterAll(async () => {
  await platform.end();
  await shop?.close();
});

// These run in order, like the life of one shop.
describe("closing a shop", () => {
  test("only the owner can close it, and nobody can close a demo shop", async () => {
    await expect(closeShop(await shop.asCashier())).rejects.toEqual(code("not_allowed"));
    await expect(closeShop({ ...shop.context, business: { ...shop.context.business, isDemo: true } })).rejects.toEqual(code("demo_fixed"));
  });

  test("a closed shop does not open, sell online or get reminders", async () => {
    expect(await findStore(slug)).toBe(shop.context.business.id);
    await closeShop(shop.context);
    await expect(loadContext(shop.owner)).rejects.toEqual(code("shop_closed"));
    expect(await findStore(slug)).toBeNull();
    await admin.query("update subscriptions set ends_at = now() + interval '1 day' where business_id = $1", [shop.context.business.id]);
    expect((await dueReminders()).map((due) => due.businessId)).not.toContain(shop.context.business.id);
  });

  test("its owner can open it again and nothing is missing", async () => {
    const closed = (await loadContext(shop.owner, { evenClosed: true }))!;
    expect(closed.business.closedAt).not.toBeNull();
    await reopenShop(closed);
    expect((await loadContext(shop.owner))!.business.closedAt).toBeNull();
    expect(await count("select count(*) from sales where business_id = $1", shop.context.business.id)).toBe(1);
  });

  test("nothing is deleted before the 30 days are over", async () => {
    const { id } = shop.context.business;
    expect(await deleteShop(id)).toBe(false);
    await closedDaysAgo(id, 29);
    expect(await shopsToDelete()).not.toContain(id);
    expect(await deleteShop(id)).toBe(false);
    expect(await count("select count(*) from sales where business_id = $1", id)).toBe(1);
  });

  test("after 30 days everything goes: rows, pictures and logins, and only this shop’s", async () => {
    const other = await openTestShop();
    const { id } = shop.context.business;
    const picture = () => new File([new Uint8Array([0xff, 0xd8, 0xff, 0xe0])], "a.jpg");
    const [mine, theirs] = [await savePicture(id, picture()), await savePicture(other.context.business.id, picture())];
    await closedDaysAgo(id, 31);
    expect(await shopsToDelete()).toContain(id);
    const people = (await admin.query("select user_id from memberships where business_id = $1", [id])).rows.map((row) => row.user_id as string);
    expect(people).toHaveLength(2);

    expect(await deleteShop(id)).toBe(true);
    const tables = await admin.query("select table_name from information_schema.columns join information_schema.tables t using (table_schema, table_name) where table_schema = 'public' and column_name = 'business_id' and t.table_type = 'BASE TABLE'");
    for (const { table_name: name } of tables.rows) expect([name, await count(`select count(*) from ${name} where business_id = $1`, id)]).toEqual([name, 0]);
    expect(await count("select count(*) from businesses where id = $1", id)).toBe(0);
    expect((await admin.query("select 1 from auth.users where id = any ($1)", [people])).rowCount).toBe(0);
    await expect(readPicture(mine)).rejects.toEqual(code("not_found"));

    expect((await readPicture(theirs)).ok).toBe(true);
    expect((await loadContext(other.owner))!.business.id).toBe(other.context.business.id);
    await removeTestShop(other.context.business.id, other.owner.id);
  });

  test("a demo shop is never deleted", async () => {
    const demo = await openTestShop();
    const { id } = demo.context.business;
    await makeDemo(id);
    await closedDaysAgo(id, 90);
    expect(await shopsToDelete()).not.toContain(id);
    expect(await deleteShop(id)).toBe(false);
    await removeTestShop(id, demo.owner.id);
  });
});
