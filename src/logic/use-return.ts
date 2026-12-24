import { useState } from "react";
import { uuidv7 } from "uuidv7";
import type { SaleDetail } from "@/server/services/sales";
import { parseQuantity, refundShare, roundMoney } from "@/shared/money";
import type { Method } from "./save-bill";

/** The refund goes off the customer's khata, and not through a payment method. */
export const toKhata = "khata";

/** Goods that come back from an old bill, and what is given back for them. */
export function useReturn(sale: SaleDetail, methods: Method[], roundTo: number) {
  const [typed, setTyped] = useState<Record<string, string>>({});
  const [isGood, setGood] = useState(true);
  const [refundBy, setRefundBy] = useState(sale.party ? toKhata : (methods.find((method) => method.kind === "cash")?.id ?? ""));
  const [reason, setReason] = useState("");

  const lines = sale.lines.map((line) => {
    const text = typed[line.id]?.trim();
    const quantity = text ? parseQuantity(text) : 0;
    const left = line.quantity - line.returned;
    return { ...line, text: typed[line.id] ?? "", left, returning: quantity ?? 0, isWrong: quantity === null || quantity > left };
  });
  const picked = lines.filter((line) => line.returning > 0);
  const hasWrong = lines.some((line) => line.isWrong);

  // The same sums as the server, so the amount shown is the amount saved.
  const isEverything = !hasWrong && lines.every((line) => line.returning === line.left);
  const exact = hasWrong ? 0 : picked.reduce((sum, line) => sum + refundShare(line.total, line.quantity, line.returned, line.returning), 0);
  const total = roundMoney(Math.max(exact + (isEverything ? sale.roundOff : 0), 0), roundTo);

  return {
    lines,
    total,
    isReady: !hasWrong && picked.length > 0,
    setQuantity: (lineId: string, text: string) => setTyped((old) => ({ ...old, [lineId]: text })),
    /** The goods can be sold again. */
    isGood,
    setGood,
    refundBy,
    setRefundBy,
    reason,
    setReason,
    body: () => ({
      id: uuidv7(),
      saleId: sale.id,
      lines: picked.map((line) => ({ saleItemId: line.id, quantity: line.returning, backInStock: isGood })),
      refunds: refundBy === toKhata || total === 0 ? [] : [{ methodId: refundBy, amount: total }],
      reason: reason.trim() || null,
    }),
  };
}

/** What may still happen to an old bill. */
export function billState(sale: SaleDetail, isReadOnly: boolean) {
  const isLive = !sale.cancelledAt && !isReadOnly;
  return {
    canReturn: isLive && sale.lines.some((line) => line.returned < line.quantity),
    // A bill with a return is kept as it is, because the return belongs to it.
    canCancel: isLive && !sale.returns.some((one) => !one.cancelledAt),
  };
}
