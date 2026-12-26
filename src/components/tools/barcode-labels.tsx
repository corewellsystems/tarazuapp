"use client";

import { PrinterIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { LabelPicture, Labels, type LabelPaper } from "@/components/labels";
import { usePrint } from "@/components/receipt/use-print";
import { Button } from "@/components/ui/button";
import { Field, SelectField } from "@/components/ui/field";
import { keep, useKept } from "@/lib/kept";
import { makeBarcode } from "@/shared/barcode";
import { parseMoney } from "@/shared/money";
import { ToolBox } from "./box";

const shopKey = "bill-maker:name";

/** Price stickers with a barcode. The same stickers that Tarazu prints for its own shops. */
export default function BarcodeLabels() {
  const t = useTranslations("Tools");
  const { print, area } = usePrint();
  const shop = useKept(shopKey);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [code, setCode] = useState("2000000000015");
  const [count, setCount] = useState("40");
  const [paper, setPaper] = useState<LabelPaper>("sheet");

  const howMany = /^\d{1,3}$/.test(count) ? Number(count) : 0;
  // A barcode of this kind can hold only plain English letters, numbers and signs.
  const isGood = /^[\x20-\x7e]{1,30}$/.test(code.trim());
  const label = { name: name.trim() || t("itemName"), price: parseMoney(price) ?? 0, code: code.trim() };
  const shopName = shop.trim() || t("yourShop");

  return (
    <ToolBox>
      <div className="grid gap-x-12 gap-y-8 lg:grid-cols-[1.6fr_1fr]">
        <div className="grid content-start gap-4 sm:grid-cols-2">
          <Field label={t("shopName")} value={shop} onChange={(event) => keep(shopKey, event.target.value)} maxLength={40} />
          <Field label={t("itemName")} value={name} onChange={(event) => setName(event.target.value)} maxLength={40} />
          <Field label={t("price")} value={price} onChange={(event) => setPrice(event.target.value)} inputMode="decimal" dir="ltr" />
          <Field label={t("code")} hint={t("codeHint")} error={isGood ? undefined : t("codeWrong")} value={code} onChange={(event) => setCode(event.target.value)} dir="ltr" maxLength={30} />
          <Field label={t("howManyLabels")} value={count} onChange={(event) => setCount(event.target.value)} inputMode="numeric" dir="ltr" />
          <SelectField
            label={t("paper")}
            value={paper}
            onChange={(event) => setPaper(event.target.value as LabelPaper)}
            options={[
              { value: "sheet", label: t("labelSheet") },
              { value: "roll", label: t("labelRoll") },
            ]}
          />
        </div>
        <div className="space-y-5">
          <div className="grid min-h-40 place-items-center rounded-2xl bg-canvas p-5">
            {isGood && (
              <div className="rounded-md bg-white p-2 shadow-card">
                <LabelPicture key={label.code} label={label} shopName={shopName} className="h-[25mm]" />
              </div>
            )}
          </div>
          <div className="flex flex-wrap gap-3">
            <Button look="main" disabled={!isGood || howMany === 0} onClick={() => print(<Labels label={label} count={howMany} paper={paper} shopName={shopName} />)}>
              <PrinterIcon size={20} />
              {t("printLabels")}
            </Button>
            <Button onClick={() => setCode(makeBarcode())}>{t("newCode")}</Button>
          </div>
        </div>
      </div>
      {area}
    </ToolBox>
  );
}
