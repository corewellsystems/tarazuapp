"use client";

import { PrinterIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { usePrint } from "@/components/receipt/use-print";
import { Button } from "@/components/ui/button";
import { Field, SelectField } from "@/components/ui/field";
import { Money } from "@/components/ui/money";
import { amountText, lineTotal, parseMoney, parseQuantity, quantityFor, roundMoney } from "@/shared/money";
import { Chips, PairTable, ToolBox } from "./box";

const rupees = [10, 20, 30, 50, 100, 200, 500, 1000];
/** In grams, or in millilitres. */
const weights = [250, 500, 750, 1000, 1500, 2000, 5000, 10_000];

/**
 * The rate of one kilo, and then rupees or weight: whichever is typed, the other
 * one is worked out. A kilo is 1000 grams, so grams are the thousandths of the money module.
 */
export default function RateWeight() {
  const t = useTranslations("Tools");
  const { print, area } = usePrint();
  const [rate, setRate] = useState("320");
  const [measure, setMeasure] = useState<"kg" | "litre">("kg");
  const [item, setItem] = useState("");
  const [typed, setTyped] = useState({ box: "rupees", text: "50" });

  const price = parseMoney(rate) || null;
  const cost = (grams: number) => roundMoney(lineTotal({ unitPrice: price ?? 0, quantity: grams }).gross, 100);
  const typedWeight = parseQuantity(typed.text);
  const amount = typed.box === "rupees" ? parseMoney(typed.text) : typedWeight === null ? null : cost(Math.round(typedWeight / 1000));
  const grams = typed.box === "grams" ? (typedWeight === null ? null : Math.round(typedWeight / 1000)) : price && amount !== null ? quantityFor(amount, price) : null;

  const small = t(measure === "kg" ? "gram" : "millilitre");
  const large = t(measure === "kg" ? "kilo" : "litre");
  const weight = (value: number) => (
    <>
      <bdi dir="ltr">{value < 1000 ? value : value / 1000}</bdi> {value < 1000 ? small : large}
    </>
  );
  const paoNames: Partial<Record<number, string>> = measure === "kg" ? { 250: t("pao1"), 500: t("half"), 750: t("pao3") } : {};
  const list = price !== null && (
    <div className="grid gap-x-12 gap-y-8 sm:grid-cols-2 print:grid-cols-2">
      <PairTable head={[t("rupees"), t("weight")]} rows={rupees.map((one) => [<Money key={one} paisa={one * 100} />, weight(quantityFor(one * 100, price))])} />
      <PairTable head={[t("weight"), t("rupees")]} rows={weights.map((one) => [paoNames[one] ? <span key={one}>{paoNames[one]} ({weight(one)})</span> : weight(one), <Money key={one} paisa={cost(one)} />])} />
    </div>
  );

  return (
    <ToolBox>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={t("rateOf", { unit: large })} value={rate} onChange={(event) => setRate(event.target.value)} inputMode="decimal" dir="ltr" error={price === null ? t("rateWrong") : undefined} />
        <SelectField
          label={t("soldBy")}
          value={measure}
          onChange={(event) => setMeasure(event.target.value as "kg" | "litre")}
          options={[
            { value: "kg", label: t("byKilo") },
            { value: "litre", label: t("byLitre") },
          ]}
        />
      </div>

      <div className="mt-6 grid items-start gap-x-6 gap-y-5 rounded-2xl cream-box p-5 sm:grid-cols-[1fr_auto_1fr]">
        <div>
          <Field label={t("rupees")} value={typed.box === "rupees" ? typed.text : amount === null ? "" : amountText(amount)} onChange={(event) => setTyped({ box: "rupees", text: event.target.value })} inputMode="decimal" dir="ltr" />
          <Chips values={[20, 50, 100, 200, 500]} say={(one) => <Money paisa={one * 100} />} onChoose={(one) => setTyped({ box: "rupees", text: String(one) })} />
        </div>
        <span aria-hidden className="self-center text-2xl font-semibold max-sm:hidden">
          =
        </span>
        <div>
          <Field label={t("weightIn", { unit: small })} value={typed.box === "grams" ? typed.text : (grams ?? "")} onChange={(event) => setTyped({ box: "grams", text: event.target.value })} inputMode="numeric" dir="ltr" />
          <Chips values={[250, 500, 750, 1000, 5000]} say={(one) => paoNames[one] ?? weight(one)} onChoose={(one) => setTyped({ box: "grams", text: String(one) })} />
        </div>
      </div>

      {price !== null && amount !== null && grams !== null && (
        <p aria-live="polite" className="mt-5 flex flex-wrap items-baseline gap-x-3 text-2xl font-bold">
          <Money paisa={amount} /> <span aria-hidden>=</span> <span>{weight(grams)}</span>
        </p>
      )}

      {list && (
        <div className="mt-8 border-t border-line pt-6">
          <h2 className="mb-4 text-xl font-semibold">{t("rateList")}</h2>
          {list}
          <div className="mt-6 flex flex-wrap items-end gap-3">
            <Field label={t("itemName")} value={item} onChange={(event) => setItem(event.target.value)} maxLength={60} className="min-w-52 flex-1" />
            <Button
              look="main"
              onClick={() =>
                print(
                  <div className="p-6 text-lg">
                    <p className="mb-6 text-center text-2xl font-bold">
                      {item} <Money paisa={price} /> / {large}
                    </p>
                    {list}
                    <p dir="ltr" className="mt-6 text-center text-sm">
                      tarazuapp.com
                    </p>
                  </div>,
                )
              }
            >
              <PrinterIcon size={20} />
              {t("printList")}
            </Button>
          </div>
        </div>
      )}
      {area}
    </ToolBox>
  );
}
