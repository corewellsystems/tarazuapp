/**
 * The only place plan prices and limits are written. The app, the API, the
 * admin panel and the public price list all read them from here.
 */
export const plans = ["basic", "mid", "pro"] as const;
export type Plan = (typeof plans)[number];

/** Features that a plan can lock. Anything not listed here is in every plan. */
export const features = [
  "staff_roles",
  "transfers",
  "price_lists",
  "all_reports",
  "custom_roles",
  "accounts",
  "payroll",
  "distribution",
  "assets",
  "store",
  "activity_log",
  "ai_data",
] as const;
export type Feature = (typeof features)[number];

/** Not shown in a price list until it works. */
export const notYet: readonly Feature[] = ["ai_data"];

const midFeatures: Feature[] = ["staff_roles", "transfers", "price_lists", "all_reports"];

type PlanDetails = {
  monthlyPrice: number;
  yearlyPrice: number;
  users: number;
  branches: number;
  features: Feature[];
};

/** Prices are in paisa. */
export const planDetails: Record<Plan, PlanDetails> = {
  basic: { monthlyPrice: 79_900, yearlyPrice: 799_000, users: 1, branches: 1, features: [] },
  mid: { monthlyPrice: 149_900, yearlyPrice: 1_499_000, users: 2, branches: 2, features: midFeatures },
  pro: { monthlyPrice: 299_900, yearlyPrice: 2_999_000, users: 10, branches: 5, features: [...features] },
};

export const trialDays = 14;

/** From this many days before the end, the shop is told every time it opens. */
export const warnDays = 5;

/** The Android app costs this much on top of any plan. The free trial has it. Prices are in paisa. */
export const mobileApp = { monthlyPrice: 30_000, yearlyPrice: 300_000 };

export type PlanPeriod = "month" | "year";

/** What a shop pays for: a plan, the mobile app for the plan it already has, or both. */
export type PlanOrder = { plan: Plan | null; withApp: boolean };
export const isForSomething = ({ plan, withApp }: PlanOrder) => plan !== null || withApp;

export function planHas(plan: Plan, feature: Feature): boolean {
  return planDetails[plan].features.includes(feature);
}

/** The cheapest plan with this feature, for the "upgrade" message. */
export function planFor(feature: Feature): Plan {
  return plans.find((plan) => planHas(plan, feature)) ?? "pro";
}
