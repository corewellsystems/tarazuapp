import "server-only";
import { desc, getTableColumns, sql } from "drizzle-orm";
import { uuidv7 } from "uuidv7";
import { z } from "zod";
import { planPrice } from "@/shared/money";
import { isForSomething, plans } from "@/shared/plans";
import { allowRead, inBusiness, notInDemo, type Context } from "../auth/context";
import { db } from "../db/client";
import { platformSettings, subscriptionPayments } from "../db/schema";
import { AppError } from "../errors";
import { paymentAlertEmail, paymentReceivedEmail } from "../emails";
import { sendMail } from "../mail";
import { record } from "./audit";

export const planPayment = z
  .object({
    plan: z.enum(plans).nullable(),
    withApp: z.boolean().default(false),
    period: z.enum(["month", "year"]),
    method: z.enum(["bank", "easypaisa", "jazzcash"]),
    reference: z.string().trim().max(60).nullable(),
    proofKey: z.string().max(200),
  })
  .refine(isForSomething);

const { email: alertEmail, ...shownToShops } = getTableColumns(platformSettings);

/** Where shopkeepers send money, and our WhatsApp number. Set in the admin panel. */
export async function getPlatformSettings() {
  const [settings] = await db.select(shownToShops).from(platformSettings);
  if (!settings) throw new Error("platform_settings is empty");
  return settings;
}

export function listPlanPayments(context: Context) {
  allowRead(context, "billing.manage");
  return inBusiness(context, (tx) =>
    tx.select().from(subscriptionPayments).orderBy(desc(subscriptionPayments.createdAt)).limit(24),
  );
}

/** What a payment is for, for how long, and what it costs. */
function termsOf({ plan, withApp, period }: z.infer<typeof planPayment>) {
  return { plan, withApp, months: period === "year" ? 12 : 1, amount: planPrice({ plan, withApp }, period) };
}

/** Works after the plan has ended too, because that is when people pay. */
export function sendPlanPayment(context: Context, input: z.infer<typeof planPayment>) {
  allowRead(context, "billing.manage");
  notInDemo(context);
  // The app alone is of no use to a shop whose plan has ended.
  if (!input.plan && context.isReadOnly) throw new AppError("plan_ended", 403);
  if (!input.proofKey.startsWith(`${context.business.id}/`)) throw new AppError("not_found", 404);

  return inBusiness(context, async (tx) => {
    const id = uuidv7();
    await tx.insert(subscriptionPayments).values({
      id,
      businessId: context.business.id,
      ...termsOf(input),
      method: input.method,
      reference: input.reference,
      proofKey: input.proofKey,
      createdBy: context.user.id,
    });
    await record(tx, context, "plan.payment_sent", id, { plan: input.plan, withApp: input.withApp, period: input.period });
    return { id };
  });
}

/** Our email service has a daily limit that sign-up codes share, so one shop cannot use it up. */
const paymentEmailsPerDay = 3;

/** Tells the shop that we have its payment, and tells us that there is one to check. */
export async function emailAboutPayment(context: Context, input: z.infer<typeof planPayment>): Promise<void> {
  const [settings] = await db.select({ email: alertEmail }).from(platformSettings);
  const [today] = await inBusiness(context, (tx) =>
    tx.select({ count: sql<number>`count(*)::int` }).from(subscriptionPayments).where(sql`${subscriptionPayments.createdAt} > now() - interval '1 day'`),
  );
  if (!settings || today!.count > paymentEmailsPerDay) return;

  const { business, user } = context;
  const payment = { business: business.name, reference: input.reference, ...termsOf(input) };
  // One failing must not stop the other.
  await sendMail(settings.email, paymentAlertEmail(payment, { ...user, phone: business.phone }), user.email).catch(console.error);
  await sendMail(user.email, paymentReceivedEmail(payment));
}
