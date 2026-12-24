"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { uuidv7 } from "uuidv7";
import { Quantity } from "@/components/app/quantity";
import { useShop } from "@/components/app/shop";
import { Button } from "@/components/ui/button";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Dialog } from "@/components/ui/dialog";
import { Field, SelectField } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { useSave } from "@/lib/api";
import { useErrorText } from "@/logic/use-error-text";
import type { PurchaseDetail } from "@/server/services/purchases";
import { parseMoney, parseQuantity } from "@/shared/money";
import type { MethodKind } from "@/shared/payments";

type Method = { id: string; name: string; kind: MethodKind };

export function PurchaseActions({ purchase, methods }: { purchase: PurchaseDetail; methods: Method[] }) {
  const t = useTranslations("Purchase");
  const { isReadOnly } = useShop();
  const [isReturning, setReturning] = useState(false);
  if (purchase.cancelledAt || isReadOnly) return null;

  const hasReturn = purchase.returns.some((one) => !one.cancelledAt);
  return (
    <>
      {purchase.lines.some((line) => line.returned < line.quantity) && <Button onClick={() => setReturning(true)}>{t("takeBack")}</Button>}
      {!hasReturn && (
        <ConfirmButton title={`${t("cancel")}?`} text={t("cancelText")} confirmLabel={t("cancel")} path={`/api/v1/purchases/${purchase.id}/cancel`} asksReason>
          {t("cancel")}
        </ConfirmButton>
      )}
      <Dialog open={isReturning} onClose={() => setReturning(false)} title={t("returnTitle")}>
        <ReturnForm purchase={purchase} methods={methods} onDone={() => setReturning(false)} />
      </Dialog>
    </>
  );
}

function ReturnForm({ purchase, methods, onDone }: { purchase: PurchaseDetail; methods: Method[]; onDone: () => void }) {
  const t = useTranslations("Purchase");
  const tCommon = useTranslations("Common");
  const tErrors = useTranslations("Errors");
  const errorText = useErrorText();
  const toast = useToast();
  const { save, isSaving, error } = useSave();
  const [typed, setTyped] = useState<Record<string, string>>({});
  const [backText, setBackText] = useState("");
  const [methodId, setMethodId] = useState(methods[0]?.id ?? "");
  const [reason, setReason] = useState("");

  const lines = purchase.lines.map((line) => {
    const text = typed[line.id]?.trim();
    const quantity = text ? parseQuantity(text) : 0;
    const left = line.quantity - line.returned;
    return { ...line, left, returning: quantity ?? 0, isWrong: quantity === null || quantity > left };
  });
  const picked = lines.filter((line) => line.returning > 0);
  const back = backText.trim() ? parseMoney(backText) : 0;

  async function submit() {
    const done = await save("POST", "/api/v1/purchases/returns", {
      id: uuidv7(),
      purchaseId: purchase.id,
      lines: picked.map((line) => ({ purchaseItemId: line.id, quantity: line.returning })),
      refunds: back ? [{ methodId, amount: back }] : [],
      reason: reason.trim() || null,
    });
    if (done === null) return;
    toast(tCommon("saved"));
    onDone();
  }

  return (
    <>
      <ul className="divide-y divide-line rounded-xl border border-line">
        {lines
          .filter((line) => line.left > 0)
          .map((line) => (
            <li key={line.id} className="flex items-center justify-between gap-4 px-4 py-3">
              <span>
                <span className="font-medium">{line.name}</span>
                <span className="block text-sm text-soft">
                  {t.rich("returnMax", { count: <Quantity value={line.left} unit={line.unit} pack={line.pack} /> } as never)}
                </span>
              </span>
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
            </li>
          ))}
      </ul>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Field
          label={t("moneyBack")}
          hint={purchase.party ? t("moneyBackHint") : undefined}
          error={back === null ? tErrors("amountInvalid") : undefined}
          inputMode="decimal"
          dir="ltr"
          value={backText}
          onChange={(event) => setBackText(event.target.value)}
        />
        <SelectField label={t("paidBy")} value={methodId} onChange={(event) => setMethodId(event.target.value)} options={methods.map((method) => ({ value: method.id, label: method.name }))} />
      </div>
      <Field className="mt-3" label={tCommon("reason")} optionalText={tCommon("optional")} value={reason} onChange={(event) => setReason(event.target.value)} />
      {error && (
        <p role="alert" className="mt-3 rounded-xl bg-owed-tint px-4 py-2.5 text-owed">
          {errorText(error)}
        </p>
      )}
      <Button look="main" className="mt-4 w-full" disabled={isSaving || picked.length === 0 || back === null || lines.some((line) => line.isWrong)} onClick={submit}>
        {isSaving ? tCommon("saving") : t("saveReturn")}
      </Button>
    </>
  );
}
