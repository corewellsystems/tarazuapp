import { writeDate, writeTime } from "@/shared/dates";
import { locale } from "~/lib/language";

/** "19 Dec 2026", or with the clock too, always in Pakistan time. */
export function when(at: string | Date, withTime = false): string {
  const moment = new Date(at);
  return writeDate(moment, locale) + (withTime ? `${locale === "ur" ? "،" : ","} ${writeTime(moment, locale)}` : "");
}
