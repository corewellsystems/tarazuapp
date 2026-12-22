"use client";

import { PrinterIcon, WhatsappLogoIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { useShop } from "@/components/app/shop";
import type { ReceiptData } from "@/components/receipt/receipt-data";
import { receiptMessage } from "@/components/receipt/share";
import { openWhatsapp } from "@/lib/whatsapp";
import { BalanceBeam } from "@/components/balance-beam";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Money } from "@/components/ui/money";

type SavedDialogProps = { receipt: ReceiptData | null; onPrint: (receipt: ReceiptData) => void; onNext: () => void };

/** Shows the change in large numbers, because that is what the cashier needs next. */
export function SavedDialog({ receipt, onPrint, onNext }: SavedDialogProps) {
  const t = useTranslations("Sale");
  const tCommon = useTranslations("Common");
  const { business } = useShop();

  return (
    <Dialog open={receipt !== null} onClose={onNext} title={t("savedTitle")}>
      {receipt && (
        <div className="text-center">
          <BalanceBeam total={receipt.grandTotal} paid={receipt.grandTotal - receipt.onKhata} className="mx-auto w-32" />
          <p className="mt-3 text-soft">
            <bdi dir="ltr">{receipt.number}</bdi>
          </p>
          {receipt.isOffline && <p className="mt-2 rounded-xl bg-brass-tint px-4 py-2.5">{t("savedOffline")}</p>}
          <p className="mt-1 text-lg">
            {receipt.change > 0 ? t("giveBack") : receipt.onKhata > 0 ? t("goesToKhata") : t("total")}
          </p>
          <Money
            paisa={receipt.change || receipt.onKhata || receipt.grandTotal}
            className={`text-3xl font-bold ${receipt.change > 0 ? "text-paid" : receipt.onKhata > 0 ? "text-owed" : ""}`}
          />
          <div className="mt-6 grid grid-cols-2 gap-3">
            <Button onClick={() => onPrint(receipt)}>
              <PrinterIcon size={20} />
              {tCommon("print")}
            </Button>
            <Button onClick={() => openWhatsapp(receipt.customer?.phone, receiptMessage(receipt, business))}>
              <WhatsappLogoIcon size={20} />
              WhatsApp
            </Button>
            <Button look="main" className="col-span-2" autoFocus onClick={onNext}>
              {t("newBill")}
            </Button>
          </div>
        </div>
      )}
    </Dialog>
  );
}
