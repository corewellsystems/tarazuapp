"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { BalanceBeam } from "@/components/balance-beam";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Money } from "@/components/ui/money";
import { billTotals, formatQuantity, lineTotal, parseMoney, settleBill } from "@/shared/money";

const items = [
  { name: "rice", unitPrice: 32_000, step: 250, weighed: true },
  { name: "oil", unitPrice: 54_500, step: 1000, weighed: false },
  { name: "tea", unitPrice: 48_050, step: 1000, weighed: false },
] as const;

/** A small working bill, to see the money module in action. Nothing is saved. */
export function BillPreview() {
  const t = useTranslations("Bill");
  const [quantities, setQuantities] = useState<number[]>([1500, 1000, 1000]);
  const [discountText, setDiscountText] = useState("50");
  const [cashText, setCashText] = useState("1000");

  const discount = readAmount(discountText);
  const cash = readAmount(cashText);

  const bill = billTotals({
    lines: items.map((item, index) => ({ unitPrice: item.unitPrice, quantity: quantities[index] ?? 0 })),
    discount: { kind: "amount", amount: discount ?? 0 },
  });
  const settled = settleBill(bill.grandTotal, { cash: cash ?? 0 });

  function changeQuantity(index: number, by: number) {
    setQuantities(quantities.map((quantity, i) => (i === index ? Math.max(0, quantity + by) : quantity)));
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_22rem]">
      <ul className="divide-y divide-line self-start rounded-xl border border-line bg-surface">
        {items.map((item, index) => {
          const quantity = quantities[index] ?? 0;
          const name = t(item.name);
          return (
            <li key={item.name} className="flex flex-wrap items-center gap-x-4 gap-y-2 p-4">
              <div className="min-w-36 flex-1">
                <p className="font-semibold">{name}</p>
                <p className="text-sm text-soft">
                  <Money paisa={item.unitPrice} /> {t(item.weighed ? "perKg" : "perPiece")}
                </p>
              </div>
              <div className="order-last flex items-center gap-1 sm:order-none">
                <StepButton label={t("less", { item: name })} onClick={() => changeQuantity(index, -item.step)} disabled={quantity === 0}>
                  −
                </StepButton>
                <span className="min-w-20 text-center font-semibold tabular-nums">
                  {formatQuantity(quantity)} {item.weighed && t("kg")}
                </span>
                <StepButton label={t("more", { item: name })} onClick={() => changeQuantity(index, item.step)}>
                  +
                </StepButton>
              </div>
              <Money paisa={lineTotal({ unitPrice: item.unitPrice, quantity }).net} className="min-w-24 text-end font-semibold" />
            </li>
          );
        })}
      </ul>

      <div className="rounded-xl border border-line bg-surface p-5">
        <dl className="space-y-1">
          <Row label={t("subtotal")} paisa={bill.subtotal} />
          <Row label={t("discount")} paisa={-bill.discount} />
          <Row label={t("roundOff")} paisa={bill.roundOff} />
          <div className="flex items-baseline justify-between gap-4 border-t border-line pt-2">
            <dt className="text-xl font-semibold">{t("total")}</dt>
            <dd className="text-2xl font-bold">
              <Money paisa={bill.grandTotal} />
            </dd>
          </div>
        </dl>

        <div className="mt-5 grid grid-cols-2 items-start gap-3">
          <AmountField label={t("discount")} text={discountText} onChange={setDiscountText} error={discount === null ? t("numberError") : undefined} />
          <AmountField label={t("cash")} text={cashText} onChange={setCashText} error={cash === null ? t("numberError") : undefined} />
        </div>
        <Button className="mt-3 w-full" onClick={() => setCashText(String(bill.grandTotal / 100))}>
          {t("exact")}
        </Button>

        <div className="mt-6">
          <BalanceBeam total={bill.grandTotal} paid={settled.paid} className="mx-auto w-52" />
          <div dir="ltr" className="mx-auto flex w-52 justify-between text-sm text-soft">
            <span className="w-16 text-center">{t("bill")}</span>
            <span className="w-16 text-center">{t("paid")}</span>
          </div>
          <p aria-live="polite" className="mt-2 text-center text-lg font-semibold">
            {bill.grandTotal === 0 ? (
              t("empty")
            ) : settled.balance > 0 ? (
              <span className="text-owed">
                {t("khata")}: <Money paisa={settled.balance} />
              </span>
            ) : settled.change > 0 ? (
              <span className="text-paid">
                {t("change")}: <Money paisa={settled.change} />
              </span>
            ) : (
              <span className="text-paid">{t("balanced")}</span>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}

/** An empty box means zero. Null means it is not an amount. */
function readAmount(text: string) {
  return text.trim() === "" ? 0 : parseMoney(text);
}

function Row({ label, paisa }: { label: string; paisa: number }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-soft">{label}</dt>
      <dd>
        <Money paisa={paisa} />
      </dd>
    </div>
  );
}

function AmountField(props: { label: string; text: string; onChange: (text: string) => void; error?: string }) {
  return (
    <Field
      label={props.label}
      value={props.text}
      onChange={(event) => props.onChange(event.target.value)}
      error={props.error}
      inputMode="decimal"
      dir="ltr"
    />
  );
}

function StepButton({ label, ...props }: React.ComponentProps<"button"> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      className="h-12 w-12 rounded-lg border border-line text-xl font-semibold hover:border-ink disabled:cursor-not-allowed disabled:text-line disabled:hover:border-line"
      {...props}
    />
  );
}
