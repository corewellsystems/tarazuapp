"use client";

import { useTranslations } from "next-intl";
import { Money } from "@/components/ui/money";
import type { billTotals } from "@/shared/money";

/** The end of a basket or an order: items, tax, delivery and the total. */
export function Totals({ bill, itemsTotal, deliveryFee }: { bill: ReturnType<typeof billTotals>; itemsTotal: number; deliveryFee: number }) {
  const t = useTranslations("Shopfront");
  const rows = [
    { text: t("itemsTotal"), amount: itemsTotal },
    ...(bill.tax > 0 ? [{ text: t("tax"), amount: bill.tax }] : []),
    { text: t("delivery"), amount: deliveryFee },
    ...(bill.roundOff !== 0 ? [{ text: t("rounding"), amount: bill.roundOff }] : []),
  ];
  return (
    <dl className="mt-2 border-t border-line pt-3">
      {rows.map((row) => (
        <div key={row.text} className="flex justify-between gap-4 py-0.5 text-soft">
          <dt>{row.text}</dt>
          <dd>{row.amount === 0 ? t("free") : <Money paisa={row.amount} />}</dd>
        </div>
      ))}
      <div className="mt-1 flex items-baseline justify-between gap-4">
        <dt className="text-lg font-semibold">{t("total")}</dt>
        <dd>
          <Money paisa={bill.grandTotal} className="text-2xl font-bold" />
        </dd>
      </div>
    </dl>
  );
}
