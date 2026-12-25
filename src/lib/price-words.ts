import { formatMoney, planPrice } from "@/shared/money";
import { planDetails, trialDays, type PlanOrder } from "@/shared/plans";

const monthly = (order: PlanOrder) => formatMoney(planPrice(order, "month"));

/** What the public texts may put in their {slots}, so that no price is typed by hand in a text. */
export const priceWords = {
  basic: monthly({ plan: "basic", withApp: false }),
  mid: monthly({ plan: "mid", withApp: false }),
  pro: monthly({ plan: "pro", withApp: false }),
  app: monthly({ plan: null, withApp: true }),
  days: trialDays,
  midUsers: planDetails.mid.users,
  proUsers: planDetails.pro.users,
  proBranches: planDetails.pro.branches,
};

export function fillPrices(text: string): string {
  return text.replace(/\{(\w+)\}/g, (slot, name: string) => String(priceWords[name as keyof typeof priceWords] ?? slot));
}
