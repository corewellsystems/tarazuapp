import {
  allocate,
  assertWhole,
  multiplyDivide,
  type BasisPoints,
  type Paisa,
  type Thousandths,
} from "./math.ts";

export type Discount =
  | { kind: "amount"; amount: Paisa }
  | { kind: "percent"; rate: BasisPoints };

export type BillLine = {
  unitPrice: Paisa;
  quantity: Thousandths;
  discount?: Discount;
  taxRate?: BasisPoints;
};

export type Bill = {
  lines: BillLine[];
  /** Discount on the whole bill, after the line discounts. */
  discount?: Discount;
  /** Delivery or other charges. Not taxed. */
  charges?: Paisa;
  /** The grand total is rounded to this. 100 is the nearest rupee, 1 is no rounding. */
  roundTo?: Paisa;
};

/** A discount can make something free, but never less than free. */
function discountOn(base: Paisa, discount?: Discount): Paisa {
  if (!discount) return 0;
  if (discount.kind === "amount") {
    assertWhole(discount.amount, "discount");
    return Math.min(discount.amount, base);
  }
  assertWhole(discount.rate, "discount rate");
  return Math.min(multiplyDivide(base, discount.rate, 10_000), base);
}

/** Price × quantity − line discount. */
export function lineTotal(line: BillLine) {
  assertWhole(line.unitPrice, "price");
  assertWhole(line.quantity, "quantity");
  const gross = multiplyDivide(line.unitPrice, line.quantity, 1000);
  const discount = discountOn(gross, line.discount);
  return { gross, discount, net: gross - discount };
}

/**
 * Every total on a bill. The sale screen, receipt, API and reports all use this.
 *
 * The bill discount is shared across the lines, so tax, returns and profit are
 * right for each item, and the lines always add up to the bill.
 */
export function billTotals(bill: Bill) {
  const charges = bill.charges ?? 0;
  const roundTo = bill.roundTo ?? 100;
  assertWhole(charges, "charges");
  assertWhole(roundTo, "round to");

  const priced = bill.lines.map((line) => ({ taxRate: line.taxRate ?? 0, ...lineTotal(line) }));
  const subtotal = sum(priced.map((line) => line.gross));
  const lineDiscount = sum(priced.map((line) => line.discount));
  const billDiscount = discountOn(subtotal - lineDiscount, bill.discount);
  const shares = allocate(billDiscount, priced.map((line) => line.net));

  const lines = priced.map((line, index) => {
    assertWhole(line.taxRate, "tax rate");
    const billDiscountShare = shares[index] ?? 0;
    const taxable = line.net - billDiscountShare;
    const tax = multiplyDivide(taxable, line.taxRate, 10_000);
    return {
      gross: line.gross,
      discount: line.discount,
      billDiscountShare,
      taxable,
      tax,
      total: taxable + tax,
    };
  });

  const tax = sum(lines.map((line) => line.tax));
  const exactTotal = sum(lines.map((line) => line.total)) + charges;
  const grandTotal = roundMoney(exactTotal, roundTo);

  return {
    lines,
    subtotal,
    discount: lineDiscount + billDiscount,
    tax,
    charges,
    roundOff: grandTotal - exactTotal,
    grandTotal,
  };
}

/**
 * What happens when the customer pays. Extra cash comes back as change, and
 * anything missing goes to their khata.
 */
export function settleBill(grandTotal: Paisa, paid: { cash?: Paisa; other?: Paisa }) {
  const cash = paid.cash ?? 0;
  const other = paid.other ?? 0;
  assertWhole(grandTotal, "total");
  assertWhole(cash, "cash");
  assertWhole(other, "other payment");
  if (other > grandTotal) {
    throw new RangeError("Only cash can be more than the bill, because only cash has change");
  }

  const received = cash + other;
  return {
    paid: Math.min(received, grandTotal),
    change: Math.max(received - grandTotal, 0),
    balance: Math.max(grandTotal - received, 0),
  };
}

/**
 * A purchase from a supplier. Freight and the discount are shared across the
 * lines, so each item knows what it really cost to bring to the shop.
 */
export function purchaseTotals(purchase: { lines: BillLine[]; discount?: Discount; charges?: Paisa }) {
  const { lines, subtotal, discount, charges, grandTotal } = billTotals({ ...purchase, roundTo: 1 });
  const costs = lines.map((line) => line.taxable);
  // Free goods have no cost to share by, so their quantity is used instead.
  const weights = sum(costs) > 0 ? costs : purchase.lines.map((line) => line.quantity);
  const chargeShares = allocate(charges, weights);
  return {
    lines: lines.map((line, index) => ({ gross: line.gross, total: line.taxable + (chargeShares[index] ?? 0) })),
    subtotal,
    discount,
    charges,
    grandTotal,
  };
}

/**
 * Money back for part of a saved line. Worked out from the running total, so
 * returning the pieces one by one gives back exactly what was paid.
 */
export function refundShare(saved: Paisa, quantity: Thousandths, returnedBefore: Thousandths, returning: Thousandths): Paisa {
  if (returnedBefore + returning > quantity) throw new RangeError("More is being returned than was bought");
  return multiplyDivide(saved, returnedBefore + returning, quantity) - multiplyDivide(saved, returnedBefore, quantity);
}

/** An amount rounded the way the shop rounds its bills. */
export function roundMoney(amount: Paisa, roundTo: Paisa): Paisa {
  return multiplyDivide(amount, 1, roundTo) * roundTo;
}

/** Sale without tax − cost. A loss is a negative number. */
export function profit(sale: Paisa, cost: Paisa): number {
  assertWhole(sale, "sale");
  assertWhole(cost, "cost");
  return sale - cost;
}

function sum(values: number[]): number {
  return values.reduce((a, b) => a + b, 0);
}
