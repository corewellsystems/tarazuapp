import { lineTotal } from "@/shared/money";
import type { SaleDetail } from "@/server/services/sales";

/** Everything a receipt shows. Made from a saved bill, or on the device without internet. */
export type ReceiptData = {
  number: string;
  isOffline: boolean;
  isCancelled: boolean;
  soldAt: string;
  branch: { name: string; address: string | null; phone: string | null };
  person: string | null;
  customer: { name: string; phone: string | null } | null;
  lines: {
    name: string;
    nameUr: string | null;
    pack: string | null;
    unit: string;
    quantity: number;
    unitPrice: number;
    /** Price × quantity, before any discount. */
    gross: number;
    discount: number;
  }[];
  subtotal: number;
  discount: number;
  tax: number;
  charges: number;
  roundOff: number;
  grandTotal: number;
  payments: { method: string; amount: number }[];
  change: number;
  onKhata: number;
  /** The customer's whole udhaar, if it is known. */
  khataBalance: number | null;
  dueOn: string | null;
  note: string | null;
};

export function receiptFromSale(sale: SaleDetail): ReceiptData {
  const cashKept = sale.payments.filter((payment) => payment.kind === "cash").reduce((sum, payment) => sum + payment.amount, 0);
  const paid = sale.payments.reduce((sum, payment) => sum + payment.amount, 0);
  const change = Math.max(sale.cashGiven - cashKept, 0);
  return {
    number: sale.number,
    isOffline: false,
    isCancelled: sale.cancelledAt !== null,
    soldAt: sale.soldAt,
    branch: { name: sale.branch, address: sale.branchAddress, phone: sale.branchPhone },
    person: sale.person,
    customer: sale.party,
    lines: sale.lines.map((line) => ({ ...line, gross: lineTotal({ unitPrice: line.unitPrice, quantity: line.quantity }).gross })),
    subtotal: sale.subtotal,
    discount: sale.discount,
    tax: sale.tax,
    charges: sale.charges,
    roundOff: sale.roundOff,
    grandTotal: sale.grandTotal,
    payments: sale.payments.map(({ method, kind, amount }) => ({ method, amount: kind === "cash" ? amount + change : amount })),
    change,
    onKhata: sale.grandTotal - paid,
    khataBalance: sale.party?.balance ?? null,
    dueOn: sale.dueOn,
    note: sale.note,
  };
}
