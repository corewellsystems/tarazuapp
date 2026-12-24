import "server-only";
import { sql } from "drizzle-orm";
import type { Plan } from "@/shared/plans";
import { planReminderEmail } from "../emails";
import { sendMail } from "../mail";
import { platformDb } from "./context";

export type Reminder = {
  businessId: string;
  business: string;
  email: string;
  plan: Plan;
  isTrial: boolean;
  reminder: "soon" | "ended";
  /** The database's own text, because it is more exact than a JavaScript date. */
  endsAt: string;
};

/**
 * Owners whose trial or plan ends within 3 days, or ended in the last 2, and who
 * have not been told. The rest wait a day, as sign-up codes share our email limit.
 */
export async function dueReminders(): Promise<Reminder[]> {
  const { rows } = await platformDb().execute(sql`
    with last as (
      select distinct on (business_id) business_id, plan, kind, ends_at,
        case when ends_at > now() then 'soon' else 'ended' end as reminder
      from subscriptions order by business_id, ends_at desc
    )
    select b.id as "businessId", b.name as business, u.email, l.plan, l.kind = 'trial' as "isTrial", l.reminder, l.ends_at::text as "endsAt"
    from last l
    join businesses b on b.id = l.business_id
    join memberships o on o.business_id = b.id and o.role = 'owner'
    join auth.users u on u.id = o.user_id
    where l.ends_at between now() - interval '2 days' and now() + interval '3 days'
      and not b.is_demo and b.suspended_at is null and b.closed_at is null
      and not exists (select 1 from subscription_payments p where p.business_id = b.id and p.accepted is null)
      and not exists (
        select 1 from plan_reminders r where r.business_id = b.id and r.reminder = l.reminder and r.ends_at = l.ends_at
      )
    order by l.ends_at limit 40`);
  return rows as Reminder[];
}

/** Sends one reminder. It is written down first, so two runs at once cannot both send it. */
export async function remind(due: Reminder): Promise<boolean> {
  const { businessId, reminder, endsAt } = due;
  const { rowCount } = await platformDb().execute(sql`
    insert into plan_reminders (business_id, reminder, ends_at) values (${businessId}, ${reminder}, ${endsAt}::timestamptz)
    on conflict do nothing`);
  if (!rowCount) return false;
  try {
    await sendMail(due.email, planReminderEmail({ ...due, endsAt: new Date(endsAt) }));
    return true;
  } catch (error) {
    console.error(error);
    // Not sent, so tomorrow's run tries again.
    await platformDb().execute(sql`
      delete from plan_reminders where business_id = ${businessId} and reminder = ${reminder} and ends_at = ${endsAt}::timestamptz`);
    return false;
  }
}
