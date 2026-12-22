import { useLocale } from "next-intl";
import { writeDate, writeTime } from "@/shared/dates";

/** A date, such as "19 Dec 2026", always in Pakistan time. Add `time` for the clock too. */
export function When({ at, time = false }: { at: string | Date; time?: boolean }) {
  const locale = useLocale();
  const date = new Date(at);
  return (
    <time dateTime={date.toISOString()} className="whitespace-nowrap">
      {writeDate(date, locale)}
      {time && <span className="text-soft">, {writeTime(date, locale)}</span>}
    </time>
  );
}
