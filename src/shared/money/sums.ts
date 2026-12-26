import type { Paisa } from "./math.ts";

/** Adds up what came in and what went out, from amounts where less than zero means out. Both are zero or more. */
export function inAndOut(amounts: Paisa[]): { in: Paisa; out: Paisa } {
  return {
    in: amounts.reduce((sum, amount) => sum + Math.max(amount, 0), 0),
    out: amounts.reduce((sum, amount) => sum + Math.max(-amount, 0), 0),
  };
}

type ListedBill = { grandTotal: Paisa; received: Paisa; cancelledAt: string | null };

/** The totals below a list of bills. A cancelled bill counts for nothing. */
export function sumBills(bills: ListedBill[]): { count: number; total: Paisa; unpaid: Paisa } {
  const good = bills.filter((bill) => !bill.cancelledAt);
  return {
    count: good.length,
    total: good.reduce((sum, bill) => sum + bill.grandTotal, 0),
    unpaid: good.reduce((sum, bill) => sum + bill.grandTotal - bill.received, 0),
  };
}

/** Money counted by its notes. `pieces` says how many there are of each note, and coins are counted together. */
export function cashTotal(pieces: Record<number, number>, coins: Paisa = 0): Paisa {
  return Object.entries(pieces).reduce((sum, [note, count]) => sum + Number(note) * 100 * count, coins);
}
