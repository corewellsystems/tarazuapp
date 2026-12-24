"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { When } from "@/components/ui/when";
import { formatMoney } from "@/shared/money";

type Day = { day: string; sales: number };

/** The next round number above the largest day, so the top line is easy to read. */
function roundTop(paisa: number): number {
  const rupees = Math.max(paisa / 100, 1);
  const size = 10 ** Math.floor(Math.log10(rupees));
  const step = [1, 2, 2.5, 5, 10].find((one) => one * size >= rupees) ?? 10;
  return step * size * 100;
}

/**
 * Sales of the last days as thin columns. One colour, because it is one thing;
 * today stands out in light yellow. Pointing at a day, or moving with Tab, shows its amount.
 */
export function SalesBars({ days }: { days: Day[] }) {
  const t = useTranslations("Dashboard");
  const locale = useLocale();
  const [picked, setPicked] = useState<number | null>(null);
  const top = roundTop(Math.max(...days.map((day) => day.sales), 0));
  const shown = days[picked ?? days.length - 1]!;
  const weekday = (day: string) =>
    new Intl.DateTimeFormat(locale === "ur" ? "ur-PK" : "en-GB", { weekday: "short", timeZone: "UTC" }).format(new Date(day));

  return (
    <figure className="p-5">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4">
        <span className="font-semibold">{t("last14")}</span>
        <span aria-live="polite" className="text-end">
          <bdi dir="ltr" className="font-semibold whitespace-nowrap tabular-nums">
            {formatMoney(shown.sales)}
          </bdi>
          <span className="ms-2 text-sm text-soft">
            <When at={shown.day} />
          </span>
        </span>
      </figcaption>

      <div className="relative ms-20 mt-5 h-40" onMouseLeave={() => setPicked(null)}>
        {[1, 0.5].map((part) => (
          <div key={part} aria-hidden className="absolute inset-x-0 border-t border-line" style={{ bottom: `${part * 100}%` }}>
            <span className="absolute end-full -top-2.5 pe-2 text-xs whitespace-nowrap text-soft">
              <bdi dir="ltr">{formatMoney(top * part)}</bdi>
            </span>
          </div>
        ))}
        <div className="absolute inset-0 flex items-end border-b border-soft">
          {days.map((day, index) => {
            const isToday = index === days.length - 1;
            return (
              <button
                key={day.day}
                type="button"
                aria-label={`${day.day}: ${formatMoney(day.sales)}`}
                onMouseEnter={() => setPicked(index)}
                onFocus={() => setPicked(index)}
                onBlur={() => setPicked(null)}
                onClick={() => setPicked(index)}
                className="group flex h-full flex-1 items-end justify-center rounded-t-md"
              >
                <span
                  className={`block w-3/5 max-w-6 rounded-t ${isToday ? "bg-cream-fade ring-1 ring-ink" : "bg-ink-soft"} ${picked !== null && picked !== index ? "opacity-40" : ""}`}
                  style={{ height: `${Math.max((day.sales / top) * 100, day.sales > 0 ? 1.5 : 0)}%` }}
                />
              </button>
            );
          })}
        </div>
      </div>
      <div aria-hidden className="ms-20 mt-1 flex text-xs text-soft">
        {days.map((day, index) => (
          <span key={day.day} className={`flex min-w-0 flex-1 justify-center whitespace-nowrap ${index % 2 === 0 ? "max-sm:invisible" : ""}`}>
            {weekday(day.day)}
          </span>
        ))}
      </div>
    </figure>
  );
}
