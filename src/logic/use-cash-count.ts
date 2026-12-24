import { useState } from "react";
import { amountText, parseMoney } from "@/shared/money";

export const notes = [5000, 1000, 500, 100, 50, 20, 10];

/** Counts a drawer by its notes, so nobody needs a calculator. The total can also be typed. */
export function useCashCount() {
  const [pieces, setPieces] = useState<Record<number, string>>({});
  const [text, setText] = useState("");
  return {
    pieces,
    text,
    /** In paisa. Null until there is an amount. */
    counted: text.trim() ? parseMoney(text) : null,
    setText(typed: string) {
      setText(typed);
      setPieces({});
    },
    setPieces(value: number, typed: string) {
      const next = { ...pieces, [value]: typed.replace(/\D/g, "") };
      setPieces(next);
      const rupees = notes.reduce((sum, one) => sum + one * Number(next[one] || 0), 0);
      setText(amountText(rupees * 100));
    },
  };
}
