import type { useTranslations } from "next-intl";
import type { PlanOrder } from "@/shared/plans";

export const planNames = { basic: "planBasic", mid: "planMid", pro: "planPro" } as const;

/** What was paid for: "Basic", "Mobile app", or "Basic + Mobile app". */
export function orderName(t: ReturnType<typeof useTranslations<"Settings">>, { plan, withApp }: PlanOrder): string {
  return [plan && t(planNames[plan]), withApp && t("mobileApp")].filter(Boolean).join(" + ");
}
