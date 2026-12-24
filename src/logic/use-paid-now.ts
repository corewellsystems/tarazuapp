import { useState } from "react";
import { amountText, parseMoney } from "@/shared/money";

/** Money a delivery brought back. It starts as the full amount, because most people pay in full. */
export function usePaidNow(total: number, methods: { id: string }[]) {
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

export type PaidNow = ReturnType<typeof usePaidNow>;
