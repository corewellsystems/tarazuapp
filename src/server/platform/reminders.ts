import "server-only";
import { sql } from "drizzle-orm";
import type { Plan } from "@/shared/plans";
import { appReminderEmail, planReminderEmail } from "../emails";
import { sendMail } from "../mail";
import { platformDb } from "./context";

export type Reminder = {
  businessId: string;
  business: string;
  email: string;
  /** Null when only the mobile app ends. */
  plan: Plan | null;
  isTrial: boolean;
  /** Does the mobile app end together with the plan? */
  hasApp: boolean;
  reminder: "soon" | "ended" | "app_soon" | "app_ended";
  /** The database's own text, because it is more exact than a JavaScript date. */
  endsAt: string;
};

/**
 * Owners whose trial, plan or mobile app ends within 3 days, or ended in the last
 * 2, and who have not been told. When the plan and the app end within a day of each
 * other, one email speaks of both. The free trial's app is not named alone. The rest wait a day, as sign-up codes share our email limit.
 */
export async function dueReminders(): Promise<Reminder[]> {
  const { rows } = await platformDb().execute(sql`
    with plans as (
      select distinct on (business_id) business_id, plan, kind, ends_at, app_ends_at(business_id) as app_ends_at
      from subscriptions order by business_id, ends_at desc
    ), last as (
      select business_id, plan, kind, ends_at, abs(extract(epoch from app_ends_at - ends_at)) < 86400 as has_app,
        case when ends_at > now() then 'soon' else 'ended' end as reminder
      from plans
      union all
      select business_id, null, 'app', app_ends_at, true, case when app_ends_at > now() then 'app_soon' else 'app_ended' end
      from plans p where abs(extract(epoch from app_ends_at - ends_at)) >= 86400
        and exists (select 1 from app_access a where a.business_id = p.business_id and a.ends_at = p.app_ends_at)
    )
    select b.id as "businessId", b.name as business, u.email, l.plan, l.kind = 'trial' as "isTrial", coalesce(l.has_app, false) as "hasApp",
      l.reminder, l.ends_at::text as "endsAt"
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
    const { business, plan, isTrial, hasApp } = due;
    const ending = { business, isTrial, hasApp, isOver: reminder.endsWith("ended"), endsAt: new Date(endsAt) };
    await sendMail(due.email, plan ? planReminderEmail({ ...ending, plan }) : appReminderEmail(ending));
    return true;
  } catch (error) {
    console.error(error);
    // Not sent, so tomorrow's run tries again.
    await platformDb().execute(sql`
      delete from plan_reminders where business_id = ${businessId} and reminder = ${reminder} and ends_at = ${endsAt}::timestamptz`);
    return false;
  }
}
