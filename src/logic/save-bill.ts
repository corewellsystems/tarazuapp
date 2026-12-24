import { uuidv7 } from "uuidv7";
import type { Shop } from "@/components/app/shop-from";
import type { ReceiptData } from "@/components/receipt/receipt-data";
import type { ApiError } from "@/lib/api";
import type { SaleDetail } from "@/server/services/sales";
import type { PartyRow } from "@/server/services/parties";
import { amountText, lineTotal, settleBill } from "@/shared/money";
import type { MethodKind } from "@/shared/payments";
import { changeShelf } from "@/shared/shelf";
import type { Bill, BillContent, PickedParty } from "./use-bill";
import type { SellData } from "./use-selling";
import type { SendResult, WaitingBill } from "./waiting-bills";

/** From the bill on the screen to what is saved and what is printed. */

export type Method = { id: string; name: string; kind: MethodKind };
export type PaymentPart = { methodId: string; amount: number };
export type PayChoice = { payments: PaymentPart[]; dueOn: string | null; overLimit: boolean };

/** The whole bill in cash, with no change. */
export const allCash = (total: number, cash: Method): PayChoice => ({ payments: total ? [{ methodId: cash.id, amount: total }] : [], dueOn: null, overLimit: false });
/** The whole bill on the customer's khata. */
export const allUdhaar: PayChoice = { payments: [], dueOn: null, overLimit: false };

type Sold = { bill: Bill; shop: Shop; choice: PayChoice; customer: PickedParty | null };

/** The bill as it is sent, or as it waits on the device. Its ID is made here, so it is never saved twice. */
export function billToSend({ bill, shop, choice, customer }: Sold, replacesId: string | null): WaitingBill {
  const id = uuidv7();
  const offlineCode = `${shop.counter.code}-${id.slice(-5).toUpperCase()}`;
  return {
    id,
    businessId: shop.business.id,
    branchId: shop.branch.id,
    counterId: shop.counter.id,
    offlineCode,
    grandTotal: bill.totals.grandTotal,
    input: {
      id,
      lines: bill.content().lines,
      discount: bill.discount,
      charges: bill.charges,
      partyId: customer?.id ?? null,
      payments: choice.payments,
      dueOn: choice.dueOn,
      note: bill.extras.note.trim() || null,
      soldAt: new Date(),
      replacesId,
      offlineCode,
      overLimit: choice.overLimit,
    },
  };
}

/** The receipt of a bill that was just saved, or that waits for the internet. */
export function receiptOfBill({ bill, shop, choice, customer }: Sold, methods: Method[], sent: WaitingBill, result: Exclude<SendResult, { error: ApiError }>): ReceiptData {
  const { totals } = bill;
  const serial = "saved" in result ? result.saved.serial : undefined;
  const cash = methods.find((method) => method.kind === "cash");
  const given = (isCash: boolean) => choice.payments.filter((part) => (part.methodId === cash?.id) === isCash).reduce((sum, part) => sum + part.amount, 0);
  const settled = settleBill(totals.grandTotal, { cash: given(true), other: given(false) });
  return {
    number: serial ? `${shop.counter.code}-${String(serial).padStart(5, "0")}` : sent.offlineCode,
    isOffline: "waiting" in result,
    isCancelled: false,
    soldAt: new Date(sent.input.soldAt ?? Date.now()).toISOString(),
    branch: shop.branch,
    person: shop.userName,
    customer: customer ? { name: customer.name, phone: customer.phone } : null,
    lines: bill.lines.map(({ item, packId, quantity, unitPrice, discount }) => {
      const total = lineTotal({ unitPrice, quantity, discount: discount ?? undefined });
      const pack = item.packs.find((one) => one.id === packId)?.name ?? null;
      return { name: item.name, nameUr: item.nameUr, pack, unit: item.unit, quantity, unitPrice, gross: total.gross, discount: total.discount };
    }),
    subtotal: totals.subtotal,
    discount: totals.discount,
    tax: totals.tax,
    charges: totals.charges,
    roundOff: totals.roundOff,
    grandTotal: totals.grandTotal,
    payments: choice.payments.map((part) => ({ method: methods.find((method) => method.id === part.methodId)?.name ?? "", amount: part.amount })),
    change: settled.change,
    onKhata: settled.balance,
    khataBalance: customer ? customer.balance + settled.balance : null,
    dueOn: choice.dueOn,
    note: bill.extras.note.trim() || null,
  };
}

export type Correcting = { id: string; number: string; content: BillContent };

/** What the sale screen starts with: empty, or with an old bill opened to be corrected. */
export function openCorrection(data: SellData, old: SaleDetail | null, branchId: string): { data: SellData; correcting?: Correcting } {
  if (!old || old.cancelledAt) return { data };
  // The goods of the old bill go back on the shelf, so they can be sold again on the corrected one.
  const items = old.branchId === branchId ? changeShelf(data.items, old.lines, "put back") : data.items;
  return { data: { ...data, items }, correcting: correctionOf(old, data.customers) };
}

function correctionOf(old: SaleDetail, customers: PartyRow[]): Correcting {
  const billDiscount = old.lines.reduce((sum, line) => sum + line.billDiscountShare, 0);
  return {
    id: old.id,
    number: old.number,
    content: {
      party: customers.find((customer) => customer.id === old.party?.id) ?? null,
      lines: old.lines.map((line) => ({
        itemId: line.itemId,
        packId: line.packId,
        quantity: line.quantity,
        unitPrice: line.unitPrice,
        discount: line.discount ? { kind: "amount", amount: line.discount } : null,
      })),
      extras: {
        discount: billDiscount ? amountText(billDiscount) : "",
        charges: old.charges ? amountText(old.charges) : "",
        note: old.note ?? "",
      },
    },
  };
}
