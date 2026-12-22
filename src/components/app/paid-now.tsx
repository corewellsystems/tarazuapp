"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Field, SelectField } from "@/components/ui/field";
import { Money } from "@/components/ui/money";
import { amountText, parseMoney } from "@/shared/money";

type Method = { id: string; name: string };

/** Money a delivery brought back. It starts as the full amount, because most people pay in full. */
export function usePaidNow(total: number, methods: Method[]) {
  const [text, setText] = useState<string | null>(null);
  const [methodId, setMethodId] = useState(methods[0]?.id ?? "");
  const amount = text === null ? total : text.trim() === "" ? 0 : parseMoney(text);
  const isRight = amount !== null && amount <= total;
  return {
    total,
    text: text ?? amountText(total),
    setText,
    methodId,
    setMethodId,
    isRight,
    left: total - (amount ?? 0),
    payments: amount ? [{ methodId, amount }] : [],
  };
}

export function PaidNow({ paid, methods }: { paid: ReturnType<typeof usePaidNow>; methods: Method[] }) {
  const t = useTranslations("Delivery");
  const tCommon = useTranslations("Common");
  const tErrors = useTranslations("Errors");
  return (
    <>
      <p className="mt-4 flex items-baseline justify-between">
        <span className="text-lg font-semibold">{tCommon("total")}</span>
        <Money paisa={paid.total} className="text-2xl font-bold" />
      </p>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <Field
          label={t("received")}
          inputMode="decimal"
          dir="ltr"
          value={paid.text}
          onChange={(event) => paid.setText(event.target.value)}
          error={paid.isRight ? undefined : tErrors("amountInvalid")}
        />
        <SelectField label={t("receivedIn")} value={paid.methodId} onChange={(event) => paid.setMethodId(event.target.value)} options={methods.map((method) => ({ value: method.id, label: method.name }))} />
      </div>
      {paid.isRight && paid.left > 0 && (
        <p className="mt-3 flex justify-between rounded-xl bg-canvas px-4 py-2.5 font-medium">
          {t("toKhata")} <Money paisa={paid.left} className="text-owed" />
        </p>
      )}
    </>
  );
}
