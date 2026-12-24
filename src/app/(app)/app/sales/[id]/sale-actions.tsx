"use client";

import { PrinterIcon, WhatsappLogoIcon } from "@phosphor-icons/react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { Quantity } from "@/components/app/quantity";
import { useShop } from "@/components/app/shop";
import { Receipt } from "@/components/receipt/receipt";
import { receiptFromSale } from "@/components/receipt/receipt-data";
import { receiptMessage } from "@/components/receipt/share";
import { openWhatsapp } from "@/lib/whatsapp";
import { usePrint } from "@/components/receipt/use-print";
import { Button, LinkButton } from "@/components/ui/button";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Dialog } from "@/components/ui/dialog";
import { Field, SelectField, ToggleField } from "@/components/ui/field";
import { Money } from "@/components/ui/money";
import { useToast } from "@/components/ui/toast";
import { useSave } from "@/lib/api";
import { nameIn } from "@/logic/item-name";
import type { Method } from "@/logic/save-bill";
import { useErrorText } from "@/logic/use-error-text";
import { billState, toKhata, useReturn } from "@/logic/use-return";
import type { SaleDetail } from "@/server/services/sales";

export function SaleActions({ sale, methods }: { sale: SaleDetail; methods: Method[] }) {
  const t = useTranslations("Sale");
  const tCommon = useTranslations("Common");
  const { business, can, isReadOnly } = useShop();
  const { print, area } = usePrint();
  const [isReturning, setReturning] = useState(false);
  const receipt = receiptFromSale(sale);
  const { canReturn, canCancel } = billState(sale, isReadOnly);

  return (
    <>
      <Button onClick={() => openWhatsapp(sale.party?.phone, receiptMessage(receipt, business))}>
        <WhatsappLogoIcon size={20} />
        WhatsApp
      </Button>
      {canReturn && can("sales.return") && <Button onClick={() => setReturning(true)}>{t("takeReturn")}</Button>}
      {canCancel && can("sales.cancel") && (
        <>
          <LinkButton href={`/app/sell?correct=${sale.id}`}>{t("correct")}</LinkButton>
          <ConfirmButton title={t("cancelTitle", { number: sale.number })} text={t("cancelText")} confirmLabel={t("cancelBill")} path={`/api/v1/sales/${sale.id}/cancel`} asksReason>
            {t("cancelBill")}
          </ConfirmButton>
        </>
      )}
      <Button look="main" onClick={() => print(<Receipt data={receipt} business={business} />)}>
        <PrinterIcon size={20} />
        {tCommon("print")}
      </Button>
      <Dialog open={isReturning} onClose={() => setReturning(false)} title={t("returnTitle")}>
        <ReturnForm sale={sale} methods={methods} onDone={() => setReturning(false)} />
      </Dialog>
      {area}
    </>
  );
}

function ReturnForm({ sale, methods, onDone }: { sale: SaleDetail; methods: Method[]; onDone: () => void }) {
  const t = useTranslations("Sale");
  const tCommon = useTranslations("Common");
  const errorText = useErrorText();
  const toast = useToast();
  const locale = useLocale();
  const { business } = useShop();
  const { save, isSaving, error } = useSave();
  const form = useReturn(sale, methods, business.roundTo);

  async function submit() {
    const done = await save("POST", "/api/v1/returns", form.body());
    if (done === null) return;
    toast(tCommon("saved"));
    onDone();
  }

  return (
    <>
      <ul className="divide-y divide-line rounded-xl border border-line">
        {form.lines.map((line) => ({ ...line, name: nameIn(locale, line) })).map((line) => (
          <li key={line.id} className="flex items-center justify-between gap-4 px-4 py-3">
            <span>
              <span className="font-medium">{line.name}</span>
              <span className="block text-sm text-soft">
                {line.left > 0 ? t.rich("returnMax", { count: <Quantity value={line.left} unit={line.unit} pack={line.pack} /> } as never) : t("returned")}
              </span>
            </span>
            {line.left > 0 && (
              <input
                aria-label={`${t("quantity")}: ${line.name}`}
                aria-invalid={line.isWrong}
                inputMode="decimal"
                dir="ltr"
                placeholder="0"
                value={line.text}
                onChange={(event) => form.setQuantity(line.id, event.target.value)}
                className="h-12 w-20 rounded-xl border border-line-strong text-center font-semibold aria-invalid:border-2 aria-invalid:border-owed"
              />
            )}
          </li>
        ))}
      </ul>
      <ToggleField className="mt-3" label={t("backInStock")} hint={t("backInStockHint")} checked={form.isGood} onChange={form.setGood} />
      <div className="mt-3 grid grid-cols-2 gap-3">
        <SelectField
          label={t("refundBy")}
          value={form.refundBy}
          onChange={(event) => form.setRefundBy(event.target.value)}
          options={[...(sale.party ? [{ value: toKhata, label: t("refundKhata") }] : []), ...methods.map((method) => ({ value: method.id, label: method.name }))]}
        />
        <Field label={tCommon("reason")} value={form.reason} onChange={(event) => form.setReason(event.target.value)} />
      </div>
      <div className="mt-4 flex items-baseline justify-between rounded-2xl bg-canvas px-4 py-3">
        <span className="text-lg">{t("refund")}</span>
        <Money paisa={form.total} className="text-2xl font-bold" />
      </div>
      {error && (
        <p role="alert" className="mt-3 rounded-xl bg-owed-tint px-4 py-2.5 text-owed">
          {errorText(error)}
        </p>
      )}
      <Button look="main" className="mt-4 w-full" disabled={isSaving || !form.isReady} onClick={submit}>
        {isSaving ? tCommon("saving") : t("saveReturn")}
      </Button>
    </>
  );
}
