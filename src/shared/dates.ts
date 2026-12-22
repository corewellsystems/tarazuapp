/** Every date in Tarazu is a day in Pakistan. Pakistan is UTC+5 and has no summer time. */
export const timeZone = "Asia/Karachi";
const offset = "+05:00";

/** A moment written for people, such as "19 Dec 2026", in Pakistan time. en-GB writes the day first, as people do in Pakistan. */
export function writeDate(moment: Date, locale: string, options: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }): string {
  return new Intl.DateTimeFormat(locale === "ur" ? "ur-PK" : "en-GB", { timeZone, ...options }).format(moment);
}

/** The time, such as "6:22 pm". The two hidden marks keep its order: without them an Urdu line shows "PM 6:22". */
export function writeTime(moment: Date, locale: string): string {
  return `\u2066${writeDate(moment, locale, { hour: "numeric", minute: "2-digit", hour12: true })}\u2069`;
}

/** A moment as a Pakistan day, such as "2026-12-19". */
export function dayOf(moment: Date): string {
  return new Date(moment.getTime() + 5 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export function today(): string {
  return dayOf(new Date());
}

/** The moment a Pakistan day begins. */
export function startOf(day: string): Date {
  return new Date(`${day}T00:00:00${offset}`);
}

/** Whole days left until a moment. Zero once it has passed. */
export function daysUntil(moment: Date | string): number {
  // The database's clock can be a little ahead, which must not turn 7 days into 8.
  const clockDifference = 5 * 60 * 1000;
  const left = new Date(moment).getTime() - Date.now() - clockDifference;
  return Math.max(0, Math.ceil(left / (24 * 60 * 60 * 1000)));
}

export function addDays(day: string, count: number): string {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, 10);
}

/** "2026-12-19" becomes "2026-12-01". */
export function monthOf(day: string): string {
  return `${day.slice(0, 7)}-01`;
}

export function addMonths(month: string, count: number): string {
  const date = new Date(`${monthOf(month)}T00:00:00Z`);
  date.setUTCMonth(date.getUTCMonth() + count);
  return date.toISOString().slice(0, 10);
}

export function daysInMonth(month: string): number {
  return Number(addDays(addMonths(month, 1), -1).slice(8));
}
