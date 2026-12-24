import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { sql } from "drizzle-orm";
import { uuidv7 } from "uuidv7";
import { inBusiness, loadContext } from "@/server/auth/context";
import { db, poolFor } from "@/server/db/client";
import { user } from "@/server/db/schema";
import { decidePayment, emailDecision, giveDays, listBusinesses, listPayments, setSuspended, settingsInput } from "@/server/platform/services";
import { dueReminders, remind } from "@/server/platform/reminders";
import { addBranch, createBusiness } from "@/server/services/business";
import { getCatalog } from "@/server/services/items";
import { readTestInbox } from "@/server/mail";
import { emailAboutPayment, getPlatformSettings, planPayment, sendPlanPayment } from "@/server/services/plan";
import { addStaff } from "@/server/services/staff";
import { daysUntil } from "@/shared/dates";
import { formatMoney, planPrice } from "@/shared/money";
import type { Plan } from "@/shared/plans";
import { openTestShop, removeTestShop, type TestShop } from "./shop";

const admin = poolFor(process.env.DATABASE_ADMIN_URL);
const platform = poolFor(process.env.DATABASE_PLATFORM_URL);
let shop: TestShop;
const reload = async () => (await loadContext(shop.owner))!;
const code = (expected: string) => expect.objectContaining({ code: expected });

/** Moves every plan of this shop back in time, as if the days had passed. */
const passDays = (days: number) =>
  admin.query("update subscriptions set starts_at = starts_at - make_interval(days => $2), ends_at = ends_at - make_interval(days => $2) where business_id = $1", [
    shop.context.business.id,
    days,
  ]);

async function pay(plan: Plan | null, accepted = true, withApp = false) {
  const { id } = await sendPlanPayment(await reload(), {
    plan,
    withApp,
    period: "month",
    method: "easypaisa",
    reference: "TX123",
    proofKey: `${shop.context.business.id}/proof.png`,
  });
  await decidePayment("admin", id, { accepted, reason: accepted ? null : "Not received" });
  return id;
}

beforeAll(async () => {
  shop = await openTestShop();
});
afterAll(async () => {
  await platform.end();
  await shop?.close();
});

test("ten shops with the same name can open at the same moment", async () => {
  const people = Array.from({ length: 10 }, () => {
    const id = uuidv7();
    return { id, name: "Same", email: `${id}@test.invalid` };
  });
  await db.insert(user).values(people.map((person) => ({ ...person, emailVerified: true })));
  const input = { name: "Samename Store", kind: "general" as const, phone: "03001234567", city: "Lahore" };
  await Promise.all(people.map((person) => createBusiness(person.id, input)));
  const contexts = await Promise.all(people.map((person) => loadContext(person)));
  const codes = contexts.map((context) => context!.business.code);
  for (const context of contexts) await removeTestShop(context!.business.id, context!.user.id);
  expect(new Set(codes).size).toBe(10);
});

// These run in order, like the life of one shop.
describe("the life of a plan", () => {
  test("a new shop gets 14 days with everything unlocked", async () => {
    const context = await reload();
    expect([context.plan, context.planKind, daysUntil(context.planEndsAt), context.isReadOnly]).toEqual(["pro", "trial", 14, false]);
  });

  test("the shop and we both get an email about a payment, and shops never see that address", async () => {
    const reference = uuidv7();
    await emailAboutPayment(await reload(), { plan: "mid", withApp: true, period: "year", method: "bank", reference, proofKey: "x" });
    const mails = (await readTestInbox()).filter((one) => one.text.includes(reference));
    const mine = mails.find((one) => one.to === shop.owner.email)?.text;
    expect(mine).toContain("wa.me");
    expect(mine).toContain(`Mid plan and mobile app, 1 year`);
    expect(mine).toContain(formatMoney(planPrice({ plan: "mid", withApp: true }, "year")));
    expect(mails.find((one) => one.to !== shop.owner.email)?.text).toContain("/admin/payments");
    expect(await getPlatformSettings()).not.toHaveProperty("email");
  });

  test("the owner is reminded once before the trial ends, and once after", async () => {
    const mine = async () => (await dueReminders()).find((due) => due.businessId === shop.context.business.id);
    const move = (days: number) => admin.query("update subscriptions set ends_at = ends_at + make_interval(days => $2) where business_id = $1", [shop.context.business.id, days]);
    expect(await mine()).toBeUndefined();

    await move(-12);
    const soon = (await mine())!;
    expect(soon).toMatchObject({ reminder: "soon", isTrial: true, email: shop.owner.email });
    expect((await Promise.all([remind(soon), remind(soon)])).sort()).toEqual([false, true]);
    const [first] = await readTestInbox();
    expect(first?.subject).toContain("free trial ends on");
    expect(first?.text).toContain("The mobile app ends on the same day");
    expect(await mine()).toBeUndefined();

    await move(-3);
    const ended = (await mine())!;
    expect(ended.reminder).toBe("ended");
    expect(await remind(ended)).toBe(true);
    expect(await mine()).toBeUndefined();
    await move(15);
  });

  test("a payment during the trial keeps the days that are left", async () => {
    await passDays(4);
    await pay("basic");
    expect([(await reload()).plan, daysUntil((await reload()).planEndsAt)]).toEqual(["pro", 10]);
    await passDays(10);
    const context = await reload();
    expect([context.plan, context.planKind, context.isReadOnly]).toEqual(["basic", "paid", false]);
    expect(daysUntil(context.planEndsAt)).toBeGreaterThanOrEqual(27);
  });

  test("Basic stops a second branch and a second login", async () => {
    const context = await reload();
    await expect(addBranch(context, { name: "Second", address: null, phone: null })).rejects.toEqual(code("branch_limit"));
    await expect(
      addStaff(context, { name: "Ali", username: "ali", password: "sabz-Chai-8841", role: "cashier", permissions: null, branchIds: null }),
    ).rejects.toEqual(code("plan_locked"));
  });

  test("an upgrade starts at once, and a refused payment changes nothing", async () => {
    await pay("pro", false);
    expect((await reload()).plan).toBe("basic");
    const id = await pay("pro");
    expect((await reload()).plan).toBe("pro");
    await expect(decidePayment("admin", id, { accepted: true, reason: null })).rejects.toEqual(code("already_cancelled"));
    expect((await listPayments()).filter((payment) => payment.business === "Testing Shop").length).toBeGreaterThanOrEqual(3);
  });

  test("the owner hears what we decided, with the reason", async () => {
    await emailDecision(await pay("mid", false));
    const [refused] = await readTestInbox();
    expect([refused?.to, refused?.text.includes("Not received")]).toEqual([shop.owner.email, true]);
    await emailDecision(await pay("pro"));
    const [accepted] = await readTestInbox();
    expect([accepted?.to, accepted?.subject]).toEqual([shop.owner.email, "Payment accepted: your Pro plan"]);
  });

  test("a payment proof from another shop is refused", async () => {
    const context = await reload();
    expect(() =>
      sendPlanPayment(context, { plan: "pro", withApp: false, period: "month", method: "bank", reference: null, proofKey: `${uuidv7()}/proof.png` }),
    ).toThrow(code("not_found"));
  });

  test("when it ends, everything can be read and nothing can be added", async () => {
    await passDays(400);
    const context = await reload();
    // The last plan they had is still known, so its pages can still be opened.
    expect([context.isReadOnly, context.plan]).toEqual([true, "pro"]);
    expect(await getCatalog(context)).toEqual([]);
    expect(() => addBranch(context, { name: "More", address: null, phone: null })).toThrow(code("plan_ended"));
  });

  test("extra days from Corewell open it again", async () => {
    await giveDays(shop.context.business.id, { plan: "mid", withApp: false, days: 7 });
    const context = await reload();
    expect([context.plan, context.planKind, context.isReadOnly, daysUntil(context.planEndsAt)]).toEqual(["mid", "gift", false, 7]);
  });

  test("a stopped shop cannot be opened until it is started again", async () => {
    await setSuspended(shop.context.business.id, true);
    await expect(reload()).rejects.toEqual(code("suspended"));
    await setSuspended(shop.context.business.id, false);
    expect((await reload()).business.suspended).toBe(false);
  });

  test("the admin list finds a shop by its owner's email", async () => {
    const [row] = await listBusinesses(shop.owner.email);
    expect(row).toMatchObject({ name: "Testing Shop", plan: "mid", planKind: "gift", email: shop.owner.email, suspended: false });
  });
});

test("a QR code for another account cannot be saved", () => {
  const settings = {
    whatsapp: "0300 1234567", email: "help@example.com", bankName: "Bank", bankTitle: "Title", bankAccount: "123",
    bankIban: "PK36SCBL0000001123456702", bankQr: "0424PK36SCBL0000001123456702", easypaisa: null, jazzcash: null,
  };
  expect(settingsInput.safeParse(settings).success).toBe(true);
  expect(settingsInput.safeParse({ ...settings, bankQr: null }).success).toBe(true);
  expect(settingsInput.safeParse({ ...settings, bankIban: null }).success).toBe(false);
  expect(settingsInput.safeParse({ ...settings, bankIban: "PK00MEZN0000000000000000" }).success).toBe(false);
});

// Its own shop, because the shop above has lived through all its plans by now.
describe("the mobile app", () => {
  let other: TestShop;
  const mine = async () => (await loadContext(other.owner))!;
  const move = (table: "subscriptions" | "app_access", days: number) =>
    admin.query(`update ${table} set starts_at = starts_at + make_interval(days => $2), ends_at = ends_at + make_interval(days => $2) where business_id = $1`, [other.context.business.id, days]);
  const order = async (plan: Plan | null, withApp: boolean) => {
    const proofKey = `${other.context.business.id}/proof.png`;
    const { id } = await sendPlanPayment(await mine(), { plan, withApp, period: "month", method: "bank", reference: null, proofKey });
    await decidePayment("admin", id, { accepted: true, reason: null });
    return id;
  };

  beforeAll(async () => {
    other = await openTestShop();
  });
  afterAll(() => removeTestShop(other.context.business.id, other.owner.id));

  test("the free trial has it, and a plan bought without it does not", async () => {
    expect([(await mine()).hasApp, daysUntil((await mine()).appEndsAt!)]).toEqual([true, 14]);
    await order("basic", false);
    await move("subscriptions", -15);
    const context = await mine();
    expect([context.plan, context.isReadOnly, context.hasApp]).toEqual(["basic", false, false]);
  });

  test("it can be added to a running plan, and starts at once with its own days", async () => {
    await emailDecision(await order(null, true));
    const context = await mine();
    expect([context.plan, context.hasApp]).toEqual(["basic", true]);
    expect(daysUntil(context.appEndsAt!)).toBeGreaterThanOrEqual(28);
    const [mail] = await readTestInbox();
    expect([mail?.to, mail?.subject]).toEqual([other.owner.email, "Payment accepted: your mobile app"]);
    expect(mail?.text).toContain("Do not have the app yet?");
  });

  test("paying again before it ends adds the new month after the old one", async () => {
    const before = daysUntil((await mine()).appEndsAt!);
    await emailDecision(await order("basic", true));
    expect(daysUntil((await mine()).appEndsAt!)).toBeGreaterThanOrEqual(before + 28);
    expect((await readTestInbox())[0]?.subject).toBe("Payment accepted: your Basic plan and mobile app");
    expect((await listPayments()).find((payment) => payment.withApp && payment.plan === null)).toBeTruthy();
  });

  test("the owner is told when only the app is about to end", async () => {
    await move("app_access", 2 - daysUntil((await mine()).appEndsAt!));
    const due = (await dueReminders()).find((one) => one.businessId === other.context.business.id)!;
    expect(due).toMatchObject({ reminder: "app_soon", plan: null });
    expect(await remind(due)).toBe(true);
    expect((await readTestInbox())[0]?.subject).toContain("mobile app ends on");
  });

  test("days given by us can be for the app alone", async () => {
    const [plan, before] = [(await mine()).planEndsAt, daysUntil((await mine()).appEndsAt!)];
    await giveDays(other.context.business.id, { plan: null, withApp: true, days: 10 });
    expect([(await mine()).planEndsAt, daysUntil((await mine()).appEndsAt!)]).toEqual([plan, before + 10]);
  });

  test("a shop cannot give itself the app, or pay for nothing", async () => {
    const add = inBusiness(other.context, (tx) => tx.execute(sql`insert into app_access (id, business_id, starts_at, ends_at) values (${uuidv7()}, ${other.context.business.id}, now(), now() + interval '1 year')`));
    await expect(add).rejects.toMatchObject({ cause: { code: "42501" } });
    expect(planPayment.safeParse({ plan: null, period: "month", method: "bank", reference: null, proofKey: "x" }).success).toBe(false);
  });

  test("a shop whose plan has ended cannot pay for the app alone", async () => {
    await move("subscriptions", -400);
    const context = await mine();
    expect(() => sendPlanPayment(context, { plan: null, withApp: true, period: "month", method: "bank", reference: null, proofKey: `${context.business.id}/proof.png` })).toThrow(code("plan_ended"));
  });
});
