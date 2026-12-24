"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { uuidv7 } from "uuidv7";
import { PaidNow } from "@/components/app/paid-now";
import { useShop } from "@/components/app/shop";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { useSave } from "@/lib/api";
import { useErrorText } from "@/logic/use-error-text";
import { usePaidNow } from "@/logic/use-paid-now";
import type { BookingRow } from "@/server/services/distribution";
import { billTotals, formatQuantity, parseQuantity } from "@/shared/money";
import type { MethodKind } from "@/shared/payments";

type DeliverProps = { order: BookingRow; methods: { id: string; name: string; kind: MethodKind }[] };

export function DeliverButton(props: DeliverProps) {
  const t = useTranslations("Delivery");
  const [isOpen, setOpen] = useState(false);
  return (
    <>
      <Button size="small" look="main" onClick={() => setOpen(true)}>
        {t("deliver")}
      </Button>
      <Dialog open={isOpen} onClose={() => setOpen(false)} title={t("deliverTitle", { name: props.order.party.name })}>
        <DeliverForm {...props} onDone={() => setOpen(false)} />
      </Dialog>
    </>
  );
}

/** The shop can take less than it ordered. Whatever it took becomes the bill. */
function DeliverForm({ order, methods, onDone }: DeliverProps & { onDone: () => void }) {
  const t = useTranslations("Delivery");
  const tCommon = useTranslations("Common");
  const errorText = useErrorText();
  const toast = useToast();
  const { business } = useShop();
  const { save, isSaving, error } = useSave();
  const [amounts, setAmounts] = useState(() => order.lines.map((line) => formatQuantity(line.quantity)));

  const taken = order.lines.map((line, index) => ({ ...line, taken: amounts[index]!.trim() === "" ? 0 : parseQuantity(amounts[index]!) }));
  const isWrong = taken.some((line) => line.taken === null || line.taken > line.quantity);
  const lines = taken.flatMap((line) => (line.taken ? [{ ...line, quantity: line.taken }] : []));
  const total = billTotals({ lines, roundTo: business.roundTo }).grandTotal;
  const paid = usePaidNow(total, methods);

  async function submit() {
    const done = await save("POST", `/api/v1/bookings/${order.id}/deliver`, {
      saleId: uuidv7(),
      lines: lines.map(({ itemId, packId, quantity, unitPrice }) => ({ itemId, packId, quantity, unitPrice })),
      payments: paid.payments,
    });
    if (done === null) return;
    toast(tCommon("saved"));
    onDone();
  }

  return (
    <>
      <p className="text-soft">{t("deliverText")}</p>
      <ul className="mt-4 divide-y divide-line rounded-xl border border-line">
        {taken.map((line, index) => (
          <li key={index} className="flex items-center justify-between gap-4 px-4 py-2.5">
            <span className="font-medium">
              {line.name} {line.pack && <span className="text-soft">({line.pack})</span>}
            </span>
            <Field
              label={`${t("quantity")} / ${formatQuantity(line.quantity)}`}
              aria-invalid={line.taken === null || line.taken > line.quantity}
              inputMode="decimal"
              dir="ltr"
              className="w-36"
              value={amounts[index]}
              onChange={(event) => setAmounts((old) => old.map((one, at) => (at === index ? event.target.value : one)))}
            />
          </li>
        ))}
      </ul>
      <PaidNow paid={paid} methods={methods} />
      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-owed-tint px-4 py-2.5 text-owed">
          {errorText(error)}
        </p>
      )}
      <Button look="main" className="mt-5 w-full" disabled={isSaving || isWrong || lines.length === 0 || !paid.isRight} onClick={submit}>
        {isSaving ? tCommon("saving") : t("makeBill")}
      </Button>
    </>
  );
}
