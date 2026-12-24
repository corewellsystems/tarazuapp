"use client";

import { BarcodeIcon } from "@phosphor-icons/react";
import JsBarcode from "jsbarcode";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useShop } from "@/components/app/shop";
import { usePrint } from "@/components/receipt/use-print";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, SelectField } from "@/components/ui/field";
import { isEan13 } from "@/shared/barcode";
import { formatMoney } from "@/shared/money";

type Label = { name: string; price: number; code: string };
type LabelButtonProps = Label & {
  /** A phone's print box knows no label rolls, only sheets. */
  onlySheets: boolean;
};
type Paper = "roll" | "sheet";

/** Prints price stickers with a barcode, on a label roll or an A4 sticker sheet. */
export function LabelButton({ onlySheets, ...label }: LabelButtonProps) {
  const t = useTranslations("Items");
  const tCommon = useTranslations("Common");
  const { business } = useShop();
  const { print, area } = usePrint();
  const [open, setOpen] = useState(false);
  const [count, setCount] = useState("10");
  const [paper, setPaper] = useState<Paper>(onlySheets ? "sheet" : "roll");
  const howMany = /^\d{1,3}$/.test(count) ? Number(count) : 0;

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <BarcodeIcon size={20} />
        {t("labels")}
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} title={t("labels")}>
        <div className="space-y-4">
          <Field label={t("labelsHow")} value={count} onChange={(event) => setCount(event.target.value)} inputMode="numeric" dir="ltr" />
          <SelectField
            label={t("labels")}
            value={paper}
            onChange={(event) => setPaper(event.target.value as Paper)}
            options={[
              ...(onlySheets ? [] : [{ value: "roll", label: t("labelsRoll") }]),
              { value: "sheet", label: t("labelsSheet") },
            ]}
          />
          <Button look="main" className="w-full" disabled={howMany === 0} onClick={() => print(<Labels label={label} count={howMany} paper={paper} shopName={business.name} />)}>
            {tCommon("print")}
          </Button>
        </div>
      </Dialog>
      {area}
    </>
  );
}

function Labels({ label, count, paper, shopName }: { label: Label; count: number; paper: Paper; shopName: string }) {
  const isRoll = paper === "roll";
  return (
    <div dir="ltr" className={isRoll ? "" : "grid grid-cols-4"}>
      <style>{isRoll ? "@page { size: 50mm 25mm; margin: 0; }" : "@page { size: A4; margin: 10mm 5mm; }"}</style>
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          className={`flex flex-col items-center justify-center overflow-hidden bg-white text-center text-ink ${isRoll ? "h-[25mm] w-[50mm] break-after-page" : "h-[27.7mm] w-[50mm]"}`}
        >
          <p className="max-w-[46mm] truncate text-[8px] leading-tight">{shopName}</p>
          <p className="max-w-[46mm] truncate text-[10px] leading-tight font-semibold">{label.name}</p>
          <svg
            ref={(svg) => {
              if (svg) JsBarcode(svg, label.code, { format: isEan13(label.code) ? "EAN13" : "CODE128", height: 34, width: 1.4, fontSize: 11, margin: 0, flat: true });
            }}
            className="h-[12mm] max-w-[44mm]"
          />
          <p className="text-[12px] leading-tight font-bold">{formatMoney(label.price)}</p>
        </div>
      ))}
    </div>
  );
}
