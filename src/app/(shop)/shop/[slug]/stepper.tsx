"use client";

import { MinusIcon, PlusIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import type { PublicItem } from "@/server/services/store";

type StepperProps = { item: PublicItem; name: string; count: number; onChange: (count: number) => void };

/** Less, how many, more. It stops at what is in stock. */
export function Stepper({ item, name, count, onChange }: StepperProps) {
  const t = useTranslations("Shopfront");
  const canAddMore = item.available === null || (count + 1) * 1000 <= item.available;
  const button = "grid h-11 w-11 place-items-center rounded-xl border border-line-strong hover:border-ink disabled:opacity-40";
  return (
    <div dir="ltr" className="flex items-center justify-between gap-2">
      <button type="button" aria-label={t("less", { item: name })} onClick={() => onChange(count - 1)} className={button}>
        <MinusIcon size={18} weight="bold" />
      </button>
      <span className="min-w-6 text-center text-lg font-semibold tabular-nums">{count}</span>
      <button type="button" aria-label={t("more", { item: name })} disabled={!canAddMore} onClick={() => onChange(count + 1)} className={button}>
        <PlusIcon size={18} weight="bold" />
      </button>
    </div>
  );
}
