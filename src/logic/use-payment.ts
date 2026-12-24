import { useState } from "react";
import { addDays, today } from "@/shared/dates";
import { amountText, parseMoney, settleBill } from "@/shared/money";
import type { Method, PayChoice } from "./save-bill";

const notes = [100, 500, 1000, 5000].map((rupees) => rupees * 100);

/** Cash, cards, wallets, part payments, or several of them together: what was typed, and what it comes to. */
export function usePayment(total: number, methods: Method[], customer: { creditDays: number | null } | null) {
  const [amounts, setAmounts] = useState<Record<string, string>>({});
  const [typedDueOn, setDueOn] = useState<string | null>(null);
  // Until a day is chosen, it follows the customer's own credit days.
  const dueOn = typedDueOn ?? (customer?.creditDays ? addDays(today(), customer.creditDays) : "");
  const [overLimit, setOverLimit] = useState(false);

  const cash = methods.find((method) => method.kind === "cash");
  /** Null when it is not an amount. */
  const read = (method: Method) => {
    const text = amounts[method.id]?.trim();
    return text ? parseMoney(text) : 0;
  };
  const set = (method: Method, text: string) => setAmounts((old) => ({ ...old, [method.id]: text }));

  const others = methods.filter((method) => method.kind !== "cash");
  const other = others.reduce((sum, method) => sum + (read(method) ?? 0), 0);
  const isTooMuch = other > total;
  const settled = settleBill(total, { cash: cash ? (read(cash) ?? 0) : 0, other: Math.min(other, total) });
  const needsCustomer = settled.balance > 0 && !customer;

  return {
    cash,
    others,
    text: (method: Method) => amounts[method.id] ?? "",
    isWrong: (method: Method) => read(method) === null,
    set,
    setExact: () => cash && set(cash, amountText(Math.max(total - other, 0))),
    /** The useful notes: the next ones at or above what is left to pay. */
    usefulNotes: notes.filter((note) => note > total).slice(0, 3),
    setNote: (note: number) => cash && set(cash, amountText(note)),
    dueOn,
    setDueOn,
    overLimit,
    setOverLimit,
    settled,
    isTooMuch,
    needsCustomer,
    isRight: !methods.some((method) => read(method) === null) && !isTooMuch && !needsCustomer,
    choice: (): PayChoice => ({
      payments: methods.flatMap((method) => {
        const amount = read(method) ?? 0;
        return amount > 0 ? [{ methodId: method.id, amount }] : [];
      }),
      dueOn: settled.balance > 0 && dueOn ? dueOn : null,
      overLimit,
    }),
  };
}
