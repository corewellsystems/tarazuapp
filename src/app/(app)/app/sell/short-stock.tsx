"use client";

import { WarningIcon } from "@phosphor-icons/react";
import { useLocale, useTranslations } from "next-intl";
import { Quantity } from "@/components/app/quantity";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { nameIn } from "@/logic/item-name";
import type { Shortage } from "@/logic/use-bill";

type ShortStockDialogProps = { open: boolean; shortages: Shortage[]; isSaving: boolean; onBack: () => void; onSell: () => void };

/** Asks before a bill sells more than the stock shows. A quick Enter closes it and sells nothing. */
export function ShortStockDialog({ open, shortages, isSaving, onBack, onSell }: ShortStockDialogProps) {
  const t = useTranslations("Sale");
  const locale = useLocale();
  return (
    <Dialog open={open} onClose={onBack} title={t("shortTitle")}>
      <div className="flex gap-3">
        <WarningIcon size={28} weight="fill" className="shrink-0 text-owed" />
        <p>{t("shortText")}</p>
      </div>
      <ul className="mt-4 divide-y divide-line rounded-xl border border-line">
        {shortages.map(({ item, needed }) => (
          <li key={item.id} className="px-4 py-3">
            <p className="font-semibold">{nameIn(locale, item)}</p>
            <p className="flex flex-wrap justify-between gap-x-6">
              <span>
                {t("inStock")}: <strong className="text-owed"><Quantity value={item.stock} unit={item.unit} /></strong>
              </span>
              <span>
                {t("onBill")}: <strong><Quantity value={needed} unit={item.unit} /></strong>
              </span>
            </p>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm text-soft">{t("shortHint")}</p>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <Button look="main" onClick={onBack}>
          {t("goBack")}
        </Button>
        <Button look="danger" disabled={isSaving} onClick={onSell}>
          {t("sellAnyway")}
        </Button>
      </div>
    </Dialog>
  );
}
