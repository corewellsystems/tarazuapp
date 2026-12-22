"use client";

import { PrinterIcon, WhatsappLogoIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { uuidv7 } from "uuidv7";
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
import { useErrorText, useSave } from "@/lib/api";
import type { SaleDetail } from "@/server/services/sales";
import { parseQuantity, refundShare, roundMoney } from "@/shared/money";
import type { MethodKind } from "@/shared/payments";

type Method = { id: string; name: string; kind: MethodKind };

export function SaleActions({ sale, methods }: { sale: SaleDetail; methods: Method[] }) {
  const t = useTranslations("Sale");
  const tCommon = useTranslations("Common");
  const { business, can, isReadOnly } = useShop();
  const { print, area } = usePrint();
  const [isReturning, setReturning] = useState(false);
  const receipt = receiptFromSale(sale);
  const isLive = !sale.cancelledAt && !isReadOnly;
  const hasReturn = sale.returns.some((one) => !one.cancelledAt);
  const canReturnMore = sale.lines.some((line) => line.returned < line.quantity);

  return (
    <>
      <Button onClick={() => openWhatsapp(sale.party?.phone, receiptMessage(receipt, business))}>
        <WhatsappLogoIcon size={20} />
        WhatsApp
      </Button>
      {isLive && can("sales.return") && canReturnMore && <Button onClick={() => setReturning(true)}>{t("takeReturn")}</Button>}
      {isLive && can("sales.cancel") && !hasReturn && (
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

const toKhata = "khata";

function ReturnForm({ sale, methods, onDone }: { sale: SaleDetail; methods: Method[]; onDone: () => void }) {
  const t = useTranslations("Sale");
  const tCommon = useTranslations("Common");
  const errorText = useErrorText();
  const toast = useToast();
  const { business } = useShop();
  const { save, isSaving, error } = useSave();
  const [typed, setTyped] = useState<Record<string, string>>({});
  const [isGood, setGood] = useState(true);
  const [refundBy, setRefundBy] = useState(sale.party ? toKhata : (methods.find((method) => method.kind === "cash")?.id ?? ""));
  const [reason, setReason] = useState("");

  const lines = sale.lines.map((line) => {
    const text = typed[line.id]?.trim();
    const quantity = text ? parseQuantity(text) : 0;
    const left = line.quantity - line.returned;
    return { ...line, left, returning: quantity ?? 0, isWrong: quantity === null || quantity > left };
  });
  const picked = lines.filter((line) => line.returning > 0);
  const hasWrong = lines.some((line) => line.isWrong);

  // The same sums as the server, so the amount shown is the amount saved.
  const isEverything = !hasWrong && lines.every((line) => line.returning === line.left);
  const exact = hasWrong ? 0 : picked.reduce((sum, line) => sum + refundShare(line.total, line.quantity, line.returned, line.returning), 0);
  const total = roundMoney(Math.max(exact + (isEverything ? sale.roundOff : 0), 0), business.roundTo);

  async function submit() {
    const done = await save("POST", "/api/v1/returns", {
      id: uuidv7(),
      saleId: sale.id,
      lines: picked.map((line) => ({ saleItemId: line.id, quantity: line.returning, backInStock: isGood })),
      refunds: refundBy === toKhata || total === 0 ? [] : [{ methodId: refundBy, amount: total }],
      reason: reason.trim() || null,
    });
    if (done === null) return;
    toast(tCommon("saved"));
    onDone();
  }

  return (
    <>
      <ul className="divide-y divide-line rounded-xl border border-line">
        {lines.map((line) => (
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
                value={typed[line.id] ?? ""}
                onChange={(event) => setTyped({ ...typed, [line.id]: event.target.value })}
                className="h-12 w-20 rounded-xl border border-line-strong text-center font-semibold aria-invalid:border-2 aria-invalid:border-owed"
              />
            )}
          </li>
        ))}
      </ul>
      <ToggleField className="mt-3" label={t("backInStock")} hint={t("backInStockHint")} checked={isGood} onChange={setGood} />
      <div className="mt-3 grid grid-cols-2 gap-3">
        <SelectField
          label={t("refundBy")}
          value={refundBy}
          onChange={(event) => setRefundBy(event.target.value)}
          options={[...(sale.party ? [{ value: toKhata, label: t("refundKhata") }] : []), ...methods.map((method) => ({ value: method.id, label: method.name }))]}
        />
        <Field label={tCommon("reason")} value={reason} onChange={(event) => setReason(event.target.value)} />
      </div>
      <div className="mt-4 flex items-baseline justify-between rounded-2xl bg-canvas px-4 py-3">
        <span className="text-lg">{t("refund")}</span>
        <Money paisa={total} className="text-2xl font-bold" />
      </div>
      {error && (
        <p role="alert" className="mt-3 rounded-xl bg-owed-tint px-4 py-2.5 text-owed">
          {errorText(error)}
        </p>
      )}
      <Button look="main" className="mt-4 w-full" disabled={isSaving || hasWrong || picked.length === 0} onClick={submit}>
        {isSaving ? tCommon("saving") : t("saveReturn")}
      </Button>
    </>
  );
}
