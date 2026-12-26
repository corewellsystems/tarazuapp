"use client";

import { BarcodeIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useShop } from "@/components/app/shop";
import { Labels, type Label, type LabelPaper } from "@/components/labels";
import { usePrint } from "@/components/receipt/use-print";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, SelectField } from "@/components/ui/field";

type LabelButtonProps = Label & {
  /** A phone's print box knows no label rolls, only sheets. */
  onlySheets: boolean;
};

/** Prints price stickers with a barcode, on a label roll or an A4 sticker sheet. */
export function LabelButton({ onlySheets, ...label }: LabelButtonProps) {
  const t = useTranslations("Items");
  const tCommon = useTranslations("Common");
  const { business } = useShop();
  const { print, area } = usePrint();
  const [open, setOpen] = useState(false);
  const [count, setCount] = useState("10");
  const [paper, setPaper] = useState<LabelPaper>(onlySheets ? "sheet" : "roll");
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
            onChange={(event) => setPaper(event.target.value as LabelPaper)}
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
