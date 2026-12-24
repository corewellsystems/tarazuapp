import { addDays, addMonths, monthOf, today } from "@/shared/dates";

/** The days people ask for most. The keys are in the "Common" texts. */
export function dayRanges() {
  const now = today();
  const month = monthOf(now);
  return [
    { key: "today", from: now, to: now },
    { key: "yesterday", from: addDays(now, -1), to: addDays(now, -1) },
    { key: "thisWeek", from: addDays(now, -6), to: now },
    { key: "thisMonth", from: month, to: now },
    { key: "lastMonth", from: addMonths(month, -1), to: addDays(month, -1) },
  ] as const;
}
