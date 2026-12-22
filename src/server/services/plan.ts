import "server-only";
import { desc } from "drizzle-orm";
import { uuidv7 } from "uuidv7";
import { z } from "zod";
import { planDetails, plans } from "@/shared/plans";
import { allowRead, inBusiness, notInDemo, type Context } from "../auth/context";
import { db } from "../db/client";
import { platformSettings, subscriptionPayments } from "../db/schema";
import { AppError } from "../errors";
import { record } from "./audit";

export const planPayment = z.object({
  plan: z.enum(plans),
  period: z.enum(["month", "year"]),
  method: z.enum(["bank", "easypaisa", "jazzcash"]),
  reference: z.string().trim().max(60).nullable(),
  proofKey: z.string().max(200),
});

/** Where shopkeepers send money, and our WhatsApp number. Set in the admin panel. */
export async function getPlatformSettings() {
  const [settings] = await db.select().from(platformSettings);
  if (!settings) throw new Error("platform_settings is empty");
  return settings;
}

export function listPlanPayments(context: Context) {
  allowRead(context, "billing.manage");
  return inBusiness(context, (tx) =>
    tx.select().from(subscriptionPayments).orderBy(desc(subscriptionPayments.createdAt)).limit(24),
  );
}

/** Works after the plan has ended too, because that is when people pay. */
export function sendPlanPayment(context: Context, input: z.infer<typeof planPayment>) {
  allowRead(context, "billing.manage");
  notInDemo(context);
  if (!input.proofKey.startsWith(`${context.business.id}/`)) throw new AppError("not_found", 404);

  const { monthlyPrice, yearlyPrice } = planDetails[input.plan];
  const isYear = input.period === "year";
  return inBusiness(context, async (tx) => {
    const id = uuidv7();
    await tx.insert(subscriptionPayments).values({
      id,
      businessId: context.business.id,
      plan: input.plan,
      months: isYear ? 12 : 1,
      amount: isYear ? yearlyPrice : monthlyPrice,
      method: input.method,
      reference: input.reference,
      proofKey: input.proofKey,
      createdBy: context.user.id,
    });
    await record(tx, context, "plan.payment_sent", id, { plan: input.plan, period: input.period });
    return { id };
  });
}
