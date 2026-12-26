"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Field } from "@/components/ui/field";
import { amountText, formatQuantity, parseMoney, parseQuantity, priceForSize } from "@/shared/money";
import { changeLength, clothLengths, type ClothLength } from "@/shared/units";
import { PairTable, ToolBox } from "./box";

const units = Object.keys(clothLengths) as ClothLength[];
const gazList = [1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 6, 7, 8, 10, 15, 20, 40];

/** Type a length or a rate in one unit, and the others follow. */
export default function Cloth() {
  const t = useTranslations("Tools");
  const [length, setLength] = useState<{ unit: ClothLength; text: string }>({ unit: "gaz", text: "3.5" });
  const [rate, setRate] = useState<{ unit: "gaz" | "metre"; text: string }>({ unit: "metre", text: "500" });

  const typedLength = parseQuantity(length.text);
  const lengthIn = (unit: ClothLength) => (unit === length.unit ? length.text : typedLength === null ? "" : formatQuantity(changeLength(typedLength, length.unit, unit)));
  const typedRate = parseMoney(rate.text);
  const rateIn = (unit: "gaz" | "metre") => (unit === rate.unit ? rate.text : typedRate === null ? "" : amountText(priceForSize(typedRate, clothLengths[rate.unit], clothLengths[unit])));
  const metres = (gaz: number) => formatQuantity(changeLength(gaz * 1000, "gaz", "metre"));

  return (
    <ToolBox>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {units.map((unit) => (
          <Field key={unit} label={t(unit)} value={lengthIn(unit)} onChange={(event) => setLength({ unit, text: event.target.value })} inputMode="decimal" dir="ltr" />
        ))}
      </div>

      <h2 className="mt-8 border-t border-line pt-6 text-xl font-semibold">{t("clothRate")}</h2>
      <div className="mt-3 grid gap-5 sm:grid-cols-2">
        {(["metre", "gaz"] as const).map((unit) => (
          <Field key={unit} label={t("rateOf", { unit: t(unit) })} value={rateIn(unit)} onChange={(event) => setRate({ unit, text: event.target.value })} inputMode="decimal" dir="ltr" />
        ))}
      </div>

      <h2 className="mt-8 border-t border-line pt-6 text-xl font-semibold">{t("clothTable")}</h2>
      <div className="mt-3 grid gap-x-12 gap-y-6 sm:grid-cols-2">
        {[gazList.slice(0, 8), gazList.slice(8)].map((part) => (
          <PairTable key={part[0]} head={[t("gaz"), t("metre")]} rows={part.map((gaz) => [<bdi key={gaz} dir="ltr">{gaz}</bdi>, <bdi key={gaz} dir="ltr">{metres(gaz)}</bdi>])} />
        ))}
      </div>
    </ToolBox>
  );
}
