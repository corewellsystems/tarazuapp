import { eq } from "drizzle-orm";
import { uuidv7 } from "uuidv7";
import { afterAll, beforeAll, expect, test } from "vitest";
import { loadContext, type Context } from "@/server/auth/context";
import { db } from "@/server/db/client";
import { account, twoFactor, user } from "@/server/db/schema";
import { addBranch } from "@/server/services/business";
import { sendPlanPayment } from "@/server/services/plan";
import { addStaff } from "@/server/services/staff";
import { makeDemo, openTestShop, type TestShop } from "./shop";

let shop: TestShop;
let demo: Context;
const refused = { cause: { code: "42501" } };
const fixed = { code: "demo_fixed" };

const setPassword = (password: string) => db.update(account).set({ password }).where(eq(account.userId, shop.owner.id));

beforeAll(async () => {
  shop = await openTestShop();
  await db.insert(account).values({ id: uuidv7(), accountId: shop.owner.id, providerId: "credential", userId: shop.owner.id, password: "first" });
  await setPassword("second"); // A normal shop's owner can do this.
  await makeDemo(shop.context.business.id);
  demo = (await loadContext(shop.owner))!;
});
afterAll(() => shop.close());

test("the app knows it is a demo", () => {
  expect([shop.context.business.isDemo, demo.business.isDemo]).toEqual([false, true]);
});

test("selling and stock work as in any shop", async () => {
  await expect(shop.addItem({ salePrice: 10000 })).resolves.toBeTruthy();
});

test("its setup, staff logins and plan payments are fixed", async () => {
  const branch = { name: "Second", address: null, phone: null };
  expect(() => addBranch(demo, branch)).toThrow(expect.objectContaining(fixed));
  await expect(
    addStaff(demo, { name: "Someone", role: "cashier", permissions: null, branchIds: null, username: "someone", password: "long-enough" }),
  ).rejects.toMatchObject(fixed);
  const payment = { plan: "pro", withApp: false, period: "month", method: "bank", reference: null, proofKey: `${demo.business.id}/x.png` } as const;
  expect(() => sendPlanPayment(demo, payment)).toThrow(expect.objectContaining(fixed));
});

test("the database refuses a new password, name or two-step sign in", async () => {
  await expect(setPassword("third")).rejects.toMatchObject(refused);
  await expect(db.update(user).set({ name: "Someone else" }).where(eq(user.id, shop.owner.id))).rejects.toMatchObject(refused);
  await expect(db.insert(twoFactor).values({ id: uuidv7(), secret: "x", backupCodes: "x", userId: shop.owner.id })).rejects.toMatchObject(refused);
});
