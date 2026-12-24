import { mobileApp, planDetails, type PlanOrder, type PlanPeriod } from "../plans.ts";
import type { Paisa } from "./math.ts";

/** What a shop pays us for a plan, for the mobile app, or for both together. */
export function planPrice({ plan, withApp }: PlanOrder, period: PlanPeriod): Paisa {
  const price = period === "year" ? "yearlyPrice" : "monthlyPrice";
  return (plan ? planDetails[plan][price] : 0) + (withApp ? mobileApp[price] : 0);
}
