"use client";

import { MagnifyingGlassIcon } from "@phosphor-icons/react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, useTransition } from "react";
import { addDays, addMonths, monthOf, today } from "@/shared/dates";

/** Filters live in the page's address, so Back works and a page can be shared. */
function useFilters() {
  const router = useRouter();
  const path = usePathname();
  const params = useSearchParams();
  const [isLoading, startLoading] = useTransition();

  function set(values: Record<string, string>) {
    const next = new URLSearchParams(params);
    for (const [name, value] of Object.entries(values)) {
      if (value) next.set(name, value);
      else next.delete(name);
    }
    startLoading(() => router.replace(`${path}?${next}`, { scroll: false }));
  }
  return { get: (name: string) => params.get(name) ?? "", set, isLoading };
}

const control = "min-h-11 rounded-xl border border-line-strong bg-surface px-3 hover:border-soft";

export function SearchBox({ label, name = "search" }: { label: string; name?: string }) {
  const filters = useFilters();
  const [text, setText] = useState(filters.get(name));
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <div className="relative min-w-60 flex-1">
      <MagnifyingGlassIcon size={20} className={`pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-soft ${filters.isLoading ? "animate-pulse" : ""}`} />
      <input
        type="search"
        aria-label={label}
        placeholder={label}
        value={text}
        onChange={(event) => {
          const next = event.target.value;
          setText(next);
          // Waits until the person stops typing.
          clearTimeout(timer.current);
          timer.current = setTimeout(() => filters.set({ [name]: next.trim() }), 300);
        }}
        className={`${control} w-full ps-10 placeholder:text-soft`}
      />
    </div>
  );
}

export function SelectFilter(props: { label: string; name: string; options: { value: string; label: string }[] }) {
  const filters = useFilters();
  return (
    <select aria-label={props.label} value={filters.get(props.name)} onChange={(event) => filters.set({ [props.name]: event.target.value })} className={control}>
      {props.options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

/** One date, or one month. The page reads it from the address. */
export function DateFilter({ label, name, value, kind = "date" }: { label: string; name: string; value: string; kind?: "date" | "month" }) {
  const filters = useFilters();
  const asTyped = kind === "month" ? value.slice(0, 7) : value;
  const last = kind === "month" ? today().slice(0, 7) : today();
  return (
    <label className="flex items-center gap-2 font-medium">
      {label}
      <input type={kind} value={asTyped} max={last} onChange={(event) => event.target.value && filters.set({ [name]: event.target.value })} className={control} />
    </label>
  );
}

/** Ready-made days, or any two dates. */
export function DateRange({ from, to }: { from: string; to: string }) {
  const t = useTranslations("Common");
  const filters = useFilters();
  const now = today();
  const month = monthOf(now);
  const choices = [
    { label: t("today"), from: now, to: now },
    { label: t("yesterday"), from: addDays(now, -1), to: addDays(now, -1) },
    { label: t("thisWeek"), from: addDays(now, -6), to: now },
    { label: t("thisMonth"), from: month, to: now },
    { label: t("lastMonth"), from: addMonths(month, -1), to: addDays(month, -1) },
  ];

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex gap-1 slide-row rounded-xl border border-line bg-surface p-1">
        {choices.map((choice) => {
          const isOn = choice.from === from && choice.to === to;
          return (
            <button
              key={choice.label}
              type="button"
              aria-pressed={isOn}
              onClick={() => filters.set({ from: choice.from, to: choice.to })}
              className={`min-h-9 shrink-0 rounded-lg px-3 text-sm font-medium whitespace-nowrap ${isOn ? "bg-ink text-white" : "text-soft hover:text-ink"}`}
            >
              {choice.label}
            </button>
          );
        })}
      </div>
      <div className="flex items-center gap-1.5">
        <input type="date" aria-label={t("from")} value={from} max={to} onChange={(event) => event.target.value && filters.set({ from: event.target.value, to })} className={control} />
        <span className="text-soft">{t("to")}</span>
        <input type="date" aria-label={t("to")} value={to} min={from} max={now} onChange={(event) => event.target.value && filters.set({ from, to: event.target.value })} className={control} />
      </div>
    </div>
  );
}
