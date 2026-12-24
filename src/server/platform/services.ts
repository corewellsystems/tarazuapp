import "server-only";
import { and, eq, isNull, sql, type SQL } from "drizzle-orm";
import { uuidv7 } from "uuidv7";
import { z } from "zod";
import { isForSomething, plans, type Plan } from "@/shared/plans";
import { businesses, platformSettings, subscriptionPayments, subscriptions } from "../db/schema";
import { planOnEmail, paymentRefusedEmail, type PaymentInEmail } from "../emails";
import { AppError } from "../errors";
import { sendMail } from "../mail";
import { platformDb } from "./context";

export type BusinessRow = {
  id: string;
  name: string;
  kind: string;
  city: string;
  phone: string;
  owner: string | null;
  email: string | null;
  joinedAt: string;
  lastSeenAt: string | null;
  plan: Plan | null;
  planKind: "trial" | "paid" | "gift" | null;
  endsAt: string | null;
  /** Until when the mobile app works. Null when the shop never had it. */
  appEndsAt: string | null;
  suspended: boolean;
  closed: boolean;
};

const planRank = sql`array_position(array['pro', 'mid', 'basic'], s.plan)`;

export async function listBusinesses(search: string): Promise<BusinessRow[]> {
  const like = `%${search}%`;
  const { rows } = await platformDb().execute(sql`
    select b.id, b.name, b.kind, b.city, b.phone, u.name as owner, u.email, b.created_at as "joinedAt",
      (select max(x.updated_at) from memberships m join auth.sessions x on x.user_id = m.user_id where m.business_id = b.id) as "lastSeenAt",
      p.plan, p.kind as "planKind", p.ends_at as "endsAt", app_ends_at(b.id) as "appEndsAt", b.suspended_at is not null as suspended, b.closed_at is not null as closed
    from businesses b
    left join memberships o on o.business_id = b.id and o.role = 'owner'
    left join auth.users u on u.id = o.user_id
    left join lateral (
      select s.plan, s.kind, s.ends_at from subscriptions s where s.business_id = b.id and s.starts_at <= now()
      order by s.ends_at > now() desc, case when s.ends_at > now() then ${planRank} end, s.ends_at desc limit 1
    ) p on true
    where ${search} = '' or b.name ilike ${like} or b.phone like ${like} or u.email ilike ${like} or b.city ilike ${like}
    order by b.created_at desc limit 300`);
  return rows as BusinessRow[];
}

export type PlatformNumbers = { businesses: number; newThisMonth: number; onTrial: number; paying: number; ended: number; waiting: number };

export async function getPlatformNumbers(): Promise<PlatformNumbers> {
  const { rows } = await platformDb().execute(sql`
    with latest as (
      select distinct on (s.business_id) s.business_id, s.kind, s.ends_at > now() as live
      from subscriptions s where s.starts_at <= now() order by s.business_id, s.ends_at > now() desc, ${planRank}, s.ends_at desc
    )
    select (select count(*)::int from businesses) as businesses,
      (select count(*)::int from businesses where created_at > now() - interval '30 days') as "newThisMonth",
      count(*) filter (where live and kind = 'trial')::int as "onTrial", count(*) filter (where live and kind = 'paid')::int as paying,
      count(*) filter (where not live)::int as ended,
      (select count(*)::int from subscription_payments where accepted is null) as waiting
    from latest`);
  return rows[0] as PlatformNumbers;
}

export type PaymentRow = {
  id: string;
  business: string;
  plan: Plan | null;
  withApp: boolean;
  months: number;
  amount: number;
  method: string;
  reference: string | null;
  proofKey: string;
  sentAt: string;
  accepted: boolean | null;
  reason: string | null;
};

export async function listPayments(): Promise<PaymentRow[]> {
  const { rows } = await platformDb().execute(sql`
    select p.id, b.name as business, p.plan, p.with_app as "withApp", p.months, p.amount, p.method, p.reference, p.proof_key as "proofKey",
      p.created_at as "sentAt", p.accepted, p.reason
    from subscription_payments p join businesses b on b.id = p.business_id
    order by p.accepted is not null, p.created_at desc limit 200`);
  return rows as PaymentRow[];
}

export const decision = z.object({ accepted: z.boolean(), reason: z.string().trim().max(300).nullable().default(null) });

/**
 * Accepts or refuses a payment. An accepted plan starts now, or when the plan
 * they already have ends, so nobody loses days they have paid for or their trial.
 * The mobile app follows the same rule, with its own days.
 */
export async function decidePayment(adminId: string, paymentId: string, input: z.infer<typeof decision>): Promise<void> {
  await platformDb().transaction(async (tx) => {
    const [payment] = await tx
      .update(subscriptionPayments)
      .set({ accepted: input.accepted, reason: input.reason, decidedAt: new Date(), decidedBy: adminId })
      .where(and(eq(subscriptionPayments.id, paymentId), isNull(subscriptionPayments.accepted)))
      .returning();
    if (!payment) throw new AppError("already_cancelled", 409);
    if (!input.accepted) return;
    if (payment.withApp) await addAppDays(tx, payment.businessId, sql`make_interval(months => ${payment.months})`, payment.id);
    if (!payment.plan) return;

    // An upgrade starts at once. The same or a smaller plan waits for the current one to end.
    const asGood = plans.slice(plans.indexOf(payment.plan));
    const starts = sql`(
      select greatest(now(), max(s.ends_at)) from subscriptions s
      where s.business_id = ${payment.businessId} and s.ends_at > now() and s.plan in (${sql.join(asGood.map((plan) => sql`${plan}`), sql`, `)})
    )`;
    await tx.execute(sql`
      insert into subscriptions (id, business_id, plan, kind, starts_at, ends_at, payment_id)
      select ${uuidv7()}, ${payment.businessId}, ${payment.plan}, 'paid', t.at, t.at + make_interval(months => ${payment.months}), ${payment.id}
      from (select coalesce(${starts}, now()) as at) t`);
  });
}

/** The days start now, or when the shop's present days with the app end. */
async function addAppDays(tx: Pick<ReturnType<typeof platformDb>, "execute">, businessId: string, length: SQL, paymentId: string | null): Promise<void> {
  await tx.execute(sql`
    insert into app_access (id, business_id, starts_at, ends_at, payment_id)
    select ${uuidv7()}, ${businessId}, t.at, t.at + ${length}, ${paymentId}::uuid
    from (select greatest(now(), app_ends_at(${businessId})) as at) t`);
}

/** Tells the shop's owner what we decided. */
export async function emailDecision(paymentId: string): Promise<void> {
  const { rows } = await platformDb().execute(sql`
    select b.name as business, p.plan, p.with_app as "withApp", p.months, p.amount::int, p.reference, p.accepted, p.reason, u.email,
      coalesce(s.starts_at, a.starts_at) as "startsAt", coalesce(s.ends_at, a.ends_at) as "endsAt", a.ends_at as "appEndsAt"
    from subscription_payments p
    join businesses b on b.id = p.business_id
    join memberships o on o.business_id = b.id and o.role = 'owner'
    join auth.users u on u.id = o.user_id
    left join subscriptions s on s.payment_id = p.id
    left join app_access a on a.payment_id = p.id
    where p.id = ${paymentId} limit 1`);
  const payment = rows[0] as
    | (PaymentInEmail & { accepted: boolean; reason: string | null; email: string; startsAt: string | null; endsAt: string | null; appEndsAt: string | null })
    | undefined;
  if (!payment) return;
  const { startsAt, endsAt, appEndsAt } = payment;
  const mail =
    payment.accepted && startsAt && endsAt
      ? planOnEmail(payment, { startsAt: new Date(startsAt), endsAt: new Date(endsAt), appEndsAt: appEndsAt ? new Date(appEndsAt) : null })
      : paymentRefusedEmail(payment, payment.reason);
  await sendMail(payment.email, mail);
}

export const giftInput = z
  .object({ plan: z.enum(plans).nullable(), withApp: z.boolean().default(false), days: z.int().min(1).max(400) })
  .refine(isForSomething);

/** Extra days of a plan, the mobile app or both, such as a longer trial. They start when the present days end. */
export async function giveDays(businessId: string, { plan, withApp, days }: z.infer<typeof giftInput>): Promise<void> {
  await platformDb().transaction(async (tx) => {
    if (withApp) await addAppDays(tx, businessId, sql`make_interval(days => ${days})`, null);
    if (!plan) return;
    await tx.execute(sql`
      insert into subscriptions (id, business_id, plan, kind, starts_at, ends_at)
      select ${uuidv7()}, ${businessId}, ${plan}, 'gift', t.at, t.at + make_interval(days => ${days})
      from (select greatest(now(), coalesce(max(ends_at), now())) as at from ${subscriptions} where business_id = ${businessId}) t`);
  });
}

export const suspendInput = z.object({ suspended: z.boolean() });

export async function setSuspended(businessId: string, suspended: boolean): Promise<void> {
  await platformDb()
    .update(businesses)
    .set({ suspendedAt: suspended ? new Date() : null })
    .where(eq(businesses.id, businessId));
}

const line = z.string().trim().min(1).max(120);
export const settingsInput = z
  .object({
    whatsapp: line,
    email: z.email(),
    bankName: line,
    bankTitle: line,
    bankAccount: line,
    bankIban: z.string().trim().regex(/^PK\d{2}[A-Z]{4}\d{16}$/).nullable(),
    bankQr: z.string().trim().max(300).nullable(),
    easypaisa: line.nullable(),
    jazzcash: line.nullable(),
  })
  // An old QR code beside a new account would send money to the wrong place.
  .refine((input) => !input.bankQr || (input.bankIban && input.bankQr.includes(input.bankIban)), { path: ["bankQr"] });

export async function savePlatformSettings(input: z.infer<typeof settingsInput>): Promise<void> {
  await platformDb().update(platformSettings).set(input).where(eq(platformSettings.id, 1));
}

export async function readPlatformSettings() {
  const [settings] = await platformDb().select().from(platformSettings);
  return settings!;
}
