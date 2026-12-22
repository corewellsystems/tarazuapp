import { assertWhole, multiplyDivide, type Paisa } from "./math.ts";

/** One month's salary. Absence is counted in half days, so half a day off is fair too. */
export function salaryFor(input: {
  monthlySalary: Paisa;
  daysInMonth: number;
  halfDaysMissed: number;
  extra: Paisa;
  otherDeduction: Paisa;
  advanceRecovered: Paisa;
}) {
  const { monthlySalary, daysInMonth, halfDaysMissed, extra, otherDeduction, advanceRecovered } = input;
  assertWhole(halfDaysMissed, "half days missed");
  const absenceDeduction = Math.min(multiplyDivide(monthlySalary, halfDaysMissed, daysInMonth * 2), monthlySalary);
  const net = monthlySalary - absenceDeduction + extra - otherDeduction - advanceRecovered;
  if (net < 0) throw new RangeError("The deductions are more than the salary");
  return { absenceDeduction, net };
}

type Asset = { cost: Paisa; scrapValue: Paisa; lifeMonths: number };

/** How much value an asset has lost after some months: the same amount each month, until only its scrap value is left. */
export function depreciationAfter(asset: Asset, months: number): Paisa {
  const used = Math.min(Math.max(months, 0), asset.lifeMonths);
  return multiplyDivide(asset.cost - asset.scrapValue, used, asset.lifeMonths);
}

/** Whole months from one day to another. The day it was bought does not count as a month. */
export function monthsBetween(from: string, to: string): number {
  const [fromYear, fromMonth, fromDay] = from.split("-").map(Number) as [number, number, number];
  const [toYear, toMonth, toDay] = to.split("-").map(Number) as [number, number, number];
  const months = (toYear - fromYear) * 12 + (toMonth - fromMonth) - (toDay < fromDay ? 1 : 0);
  return Math.max(months, 0);
}
