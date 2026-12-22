"use client";

import { MinusIcon, PlusIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { BalanceBeam } from "@/components/balance-beam";
import { Money } from "@/components/ui/money";
import { billTotals, formatMoney, formatQuantity, settleBill } from "@/shared/money";

const items = [
  { text: "itemRice", unitPrice: 32_000, step: 500, start: 1500 },
  { text: "itemOil", unitPrice: 54_500, step: 1000, start: 1000 },
  { text: "itemTea", unitPrice: 48_000, step: 1000, start: 0 },
] as const;

const notes = [50_000, 100_000, 500_000];

/**
 * A small bill that visitors can play with. It uses the same money module as
 * the real system, so what they see is how it works.
 */
export function LiveBill() {
  const t = useTranslations("Home");
  const tBill = useTranslations("Bill");
  const [quantities, setQuantities] = useState<number[]>(items.map((item) => item.start));
  const [cash, setCash] = useState(50_000);

  const { grandTotal } = billTotals({ lines: items.map((item, index) => ({ unitPrice: item.unitPrice, quantity: quantities[index]! })) });
  const settled = settleBill(grandTotal, { cash });
  const change = (index: number, by: number) => setQuantities((old) => old.map((quantity, i) => (i === index ? Math.max(0, quantity + by) : quantity)));

  return (
    <div className="rounded-3xl border border-line bg-surface p-5 shadow-raised sm:p-6">
      <ul className="divide-y divide-line">
        {items.map((item, index) => {
          const quantity = quantities[index]!;
          const name = t(item.text);
          return (
            <li key={item.text} className="flex items-center gap-3 py-2.5">
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{name}</span>
                <Money paisa={item.unitPrice} className="text-sm text-soft" />
              </span>
              <button type="button" aria-label={tBill("less", { item: name })} disabled={quantity === 0} onClick={() => change(index, -item.step)} className="grid h-11 w-11 place-items-center rounded-xl border border-line-strong hover:border-ink disabled:text-line-strong">
                <MinusIcon size={18} weight="bold" />
              </button>
              <span className="w-9 text-center font-semibold tabular-nums">{formatQuantity(quantity)}</span>
              <button type="button" aria-label={tBill("more", { item: name })} onClick={() => change(index, item.step)} className="grid h-11 w-11 place-items-center rounded-xl border border-line-strong hover:border-ink">
                <PlusIcon size={18} weight="bold" />
              </button>
            </li>
          );
        })}
      </ul>

      <div className="mt-3 flex items-baseline justify-between border-t-2 border-ink pt-3">
        <span className="text-lg font-semibold">{tBill("total")}</span>
        <Money paisa={grandTotal} className="text-2xl font-bold" />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="me-auto text-soft">{tBill("cash")}</span>
        {[...notes, grandTotal].map((note, index) => (
          <button
            key={index}
            type="button"
            aria-pressed={cash === note}
            onClick={() => setCash(note)}
            className="min-h-11 rounded-xl border border-line-strong px-3 text-sm font-semibold hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white"
          >
            {index === notes.length ? tBill("exact") : formatMoney(note)}
          </button>
        ))}
      </div>

      <div className="mt-5 flex items-center gap-6 rounded-2xl bg-canvas p-4">
        <BalanceBeam total={grandTotal} paid={settled.paid} className="w-32 shrink-0" />
        <p aria-live="polite" className="text-lg font-semibold">
          {grandTotal === 0 ? (
            <span className="text-soft">{tBill("empty")}</span>
          ) : settled.balance > 0 ? (
            <span className="text-owed">
              {tBill("khata")} <Money paisa={settled.balance} className="block text-xl" />
            </span>
          ) : settled.change > 0 ? (
            <span className="text-paid">
              {tBill("change")} <Money paisa={settled.change} className="block text-xl" />
            </span>
          ) : (
            <span className="text-paid">{tBill("balanced")}</span>
          )}
        </p>
      </div>
    </div>
  );
}
