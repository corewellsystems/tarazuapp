import "server-only";
import { and, eq, sql } from "drizzle-orm";
import { uuidv7 } from "uuidv7";
import { z } from "zod";
import { planDetails, trialDays } from "@/shared/plans";
import { shopKinds } from "@/shared/shop-kinds";
import { allowSetup, inBusiness, type Context } from "../auth/context";
import {
  branches,
  businesses,
  counters,
  memberships,
  moneyCategories,
  paymentMethods,
} from "../db/schema";
import { rowsOf, withBusiness, type BusinessDb } from "../db/with-business";
import { AppError } from "../errors";
import { record } from "./audit";
import { address, name, note, phone } from "./inputs";

export const newBusiness = z.object({
  name: name,
  kind: z.enum(shopKinds),
  phone: phone,
  city: name,
});

const firstExpenses = ["Rent", "Electricity", "Salaries", "Tea and food", "Transport", "Repairs", "Other"];

/** Makes the shop, its first branch and counter, the owner, and starts the free trial. */
export async function createBusiness(userId: string, input: z.infer<typeof newBusiness>): Promise<void> {
  const businessId = uuidv7();
  await withBusiness(businessId, async (tx) => {
    const code = await freeCode(tx, input.name);
    const own = { businessId };
    const branchId = uuidv7();
    await tx.insert(businesses).values({ id: businessId, code, ...input });
    await tx.insert(branches).values({ ...own, id: branchId, name: "Main", phone: input.phone });
    await tx.insert(counters).values({ ...own, id: uuidv7(), branchId, code: "A1" });
    // A login that already has a shop fails here, because user_id is unique.
    await tx.insert(memberships).values({ ...own, id: uuidv7(), userId, role: "owner" });
    await tx.insert(paymentMethods).values([
      { ...own, id: uuidv7(), name: "Cash", kind: "cash" },
      { ...own, id: uuidv7(), name: "Easypaisa", kind: "wallet" },
      { ...own, id: uuidv7(), name: "JazzCash", kind: "wallet" },
      { ...own, id: uuidv7(), name: "Bank", kind: "bank" },
      { ...own, id: uuidv7(), name: "Card", kind: "card" },
    ]);
    await tx.insert(moneyCategories).values([
      ...firstExpenses.map((one) => ({ ...own, id: uuidv7(), name: one, kind: "expense" as const })),
      { ...own, id: uuidv7(), name: "Other income", kind: "income" as const },
    ]);
    await tx.execute(sql`select start_trial(${uuidv7()}, ${trialDays})`);
  });
}

/**
 * "Bismillah General Store" becomes "bismillah", or "bismillah2" if that is
 * taken. Two shops opening at the same moment wait for each other here.
 */
async function freeCode(tx: BusinessDb, shopName: string): Promise<string> {
  const firstWord = shopName.toLowerCase().match(/[a-z0-9]{3,}/)?.[0] ?? "shop";
  const base = firstWord.slice(0, 20);
  await tx.execute(sql`select pg_advisory_xact_lock(hashtext('business_code'))`);
  const [row] = await rowsOf<{ code: string }>(tx, sql`select free_business_code(${base}) as code`);
  return row!.code;
}

export const businessSettings = z.object({
  name: name,
  nameUr: name.nullable(),
  kind: z.enum(shopKinds),
  phone: phone,
  city: name,
  address: address.nullable(),
  taxNumber: z.string().trim().max(30).nullable(),
  allowNegativeStock: z.boolean(),
  roundTo: z.union([z.literal(1), z.literal(100), z.literal(500), z.literal(1000)]),
  grouping: z.enum(["thousand", "lakh"]),
  receiptLanguage: z.enum(["en", "ur"]),
  receiptSize: z.enum(["80", "58", "a4"]),
  receiptNote: note.nullable(),
});

export function updateBusiness(context: Context, input: z.infer<typeof businessSettings>) {
  allowSetup(context, "settings.manage");
  return inBusiness(context, async (tx) => {
    await tx.update(businesses).set(input).where(eq(businesses.id, context.business.id));
    await record(tx, context, "settings.changed");
  });
}

export const branchInput = z.object({ name: name, address: address.nullable(), phone: phone.nullable() });

/** Every new branch gets its own counter, so its bill numbers are easy to tell apart. */
export function addBranch(context: Context, input: z.infer<typeof branchInput>) {
  allowSetup(context, "settings.manage");
  return inBusiness(context, async (tx) => {
    const active = await tx.$count(branches, eq(branches.active, true));
    if (active >= planDetails[context.plan].branches) throw new AppError("branch_limit", 403);

    const own = { businessId: context.business.id };
    const branchId = uuidv7();
    const letters = await tx.$count(branches);
    await tx.insert(branches).values({ ...own, id: branchId, ...input });
    const code = `${String.fromCharCode(65 + (letters % 26))}1`;
    await tx.insert(counters).values({ ...own, id: uuidv7(), branchId, code });
    await record(tx, context, "branch.added", branchId, { name: input.name });
    return { id: branchId };
  });
}

export function updateBranch(context: Context, id: string, input: z.infer<typeof branchInput>) {
  allowSetup(context, "settings.manage");
  return inBusiness(context, async (tx) => {
    const { rowCount } = await tx.update(branches).set(input).where(eq(branches.id, id));
    if (!rowCount) throw new AppError("not_found", 404);
    await record(tx, context, "branch.changed", id, { name: input.name });
  });
}

/** Adds another cash counter to a branch: A1, then A2, and so on. */
export function addCounter(context: Context, branchId: string) {
  allowSetup(context, "settings.manage");
  return inBusiness(context, async (tx) => {
    const existing = await tx.select().from(counters).where(and(eq(counters.branchId, branchId)));
    const letter = existing[0]?.code[0] ?? "A";
    const id = uuidv7();
    const code = `${letter}${existing.length + 1}`;
    await tx.insert(counters).values({ businessId: context.business.id, id, branchId, code });
    await record(tx, context, "counter.added", id, { code });
    return { id, code };
  });
}
