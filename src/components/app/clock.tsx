"use client";

import { useLocale } from "next-intl";
import { useSyncExternalStore } from "react";
import { writeDate, writeTime } from "@/shared/dates";

const minute = 60_000;

/** Looks every second, so the time is right again as soon as a sleeping computer wakes. */
function watch(listener: () => void) {
  const timer = setInterval(listener, 1000);
  return () => clearInterval(timer);
}

const thisMinute = () => Math.floor(Date.now() / minute);

/**
 * Today's date and the time in Pakistan, from this device's clock. A thin line under
 * the top bar on small screens, and in its corner on wide ones. Empty until the page
 * is running, because a time written by the server would already be old.
 */
export function Clock() {
  const locale = useLocale();
  const count = useSyncExternalStore(watch, thisMinute, () => null);
  const now = count === null ? null : new Date(count * minute);

  return (
    <p className="flex h-7 items-center justify-between border-t border-line text-xs whitespace-nowrap text-soft lg:h-auto lg:min-w-40 lg:flex-col-reverse lg:items-end lg:gap-1 lg:border-t-0">
      {now && (
        <>
          <span className="lg:leading-none">{writeDate(now, locale, { weekday: "long", day: "numeric", month: "short", year: "numeric" })}</span>
          <time dateTime={now.toISOString()} className="font-semibold text-ink tabular-nums lg:text-lg lg:leading-none">
            {writeTime(now, locale)}
          </time>
        </>
      )}
    </p>
  );
}
