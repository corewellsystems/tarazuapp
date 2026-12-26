"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Field } from "@/components/ui/field";
import { Money } from "@/components/ui/money";
import { amountText, costOfOne, earnings, lineTotal, parseMoney, parseQuantity, priceWithMarkup, purchaseTotals } from "@/shared/money";
import { Answer, Chips, ToolBox } from "./box";

/** In basis points: 1000 is 10%. */
const markups = [500, 1000, 1500, 2000, 2500, 3000, 5000];

/** From what was paid for the goods to the profit on one, or from the wanted profit to the price. */
export default function Profit() {
  const t = useTranslations("Tools");
  const [paid, setPaid] = useState("2400");
  const [count, setCount] = useState("24");
  const [freight, setFreight] = useState("120");
  const [price, setPrice] = useState("130");

  const quantity = parseQuantity(count) || null;
  const spent = purchaseTotals({ lines: [{ unitPrice: parseMoney(paid) ?? 0, quantity: 1000 }], charges: parseMoney(freight) ?? 0 }).grandTotal;
  const cost = quantity && spent > 0 ? costOfOne(spent, quantity) : null;
  const sale = parseMoney(price) || null;
  const result = cost && sale ? earnings(sale, cost) : null;
  const percent = (rate: number) => <bdi dir="ltr">{(rate / 100).toFixed(1)}%</bdi>;

  return (
    <ToolBox>
      <div className="grid gap-5 sm:grid-cols-3">
        <Field label={t("paidFor")} value={paid} onChange={(event) => setPaid(event.target.value)} inputMode="decimal" dir="ltr" />
        <Field label={t("howMany")} value={count} onChange={(event) => setCount(event.target.value)} inputMode="decimal" dir="ltr" />
        <Field label={t("freight")} value={freight} onChange={(event) => setFreight(event.target.value)} inputMode="decimal" dir="ltr" />
      </div>
      {cost && (
        <p className="mt-4 text-lg">
          {t("oneCosts")} <Money paisa={cost} className="font-bold" />
        </p>
      )}

      <div className="mt-6 border-t border-line pt-6">
        <Field label={t("sellFor")} value={price} onChange={(event) => setPrice(event.target.value)} inputMode="decimal" dir="ltr" className="max-w-xs" />
        {cost && (
          <>
            <p className="mt-4 text-soft">{t("orAdd")}</p>
            <Chips values={markups} say={(markup) => <bdi dir="ltr">{markup / 100}%</bdi>} onChoose={(markup) => setPrice(amountText(priceWithMarkup(cost, markup)))} />
          </>
        )}
      </div>

      {result && quantity && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Answer name={t(result.profit < 0 ? "lossOnOne" : "profitOnOne")} tone={result.profit < 0 ? "text-owed" : "text-paid"}>
            <Money paisa={Math.abs(result.profit)} />
          </Answer>
          <Answer name={t("profitOnAll")} tone={result.profit < 0 ? "text-owed" : "text-paid"}>
            <Money paisa={Math.sign(result.profit) * lineTotal({ unitPrice: Math.abs(result.profit), quantity }).gross} />
          </Answer>
          <Answer name={t("markup")}>{percent(result.markup)}</Answer>
          <Answer name={t("margin")}>{percent(result.margin)}</Answer>
        </div>
      )}
    </ToolBox>
  );
}
