import { describe, expect, test } from "vitest";
import {
  billTotals,
  discountText,
  formatMoney,
  formatQuantity,
  inAndOut,
  lineTotal,
  parseDiscount,
  parseMoney,
  parseQuantity,
  planPrice,
  profit,
  purchaseTotals,
  refundShare,
  settleBill,
  sumBills,
  type Bill,
} from "./index.ts";
import { allocate } from "./math.ts";

const one = 1000; // one piece
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

describe("lineTotal", () => {
  test("price times quantity", () => {
    expect(lineTotal({ unitPrice: 54_500, quantity: 2 * one }).net).toBe(109_000);
  });

  test("weighed items: 1.5 kg at Rs 320", () => {
    expect(lineTotal({ unitPrice: 32_000, quantity: 1500 }).net).toBe(48_000);
  });

  test("half a paisa rounds up", () => {
    expect(lineTotal({ unitPrice: 1, quantity: 500 }).net).toBe(1);
    expect(lineTotal({ unitPrice: 1, quantity: 499 }).net).toBe(0);
  });

  test("discount in rupees and in percent", () => {
    const line = { unitPrice: 10_000, quantity: 3 * one };
    expect(lineTotal({ ...line, discount: { kind: "amount", amount: 2_500 } }).net).toBe(27_500);
    expect(lineTotal({ ...line, discount: { kind: "percent", rate: 1000 } }).net).toBe(27_000);
  });

  test("a discount never makes the price negative", () => {
    const line = { unitPrice: 10_000, quantity: one };
    expect(lineTotal({ ...line, discount: { kind: "amount", amount: 99_999 } }).net).toBe(0);
    expect(lineTotal({ ...line, discount: { kind: "percent", rate: 20_000 } }).net).toBe(0);
  });

  test("refuses decimals and negative numbers", () => {
    expect(() => lineTotal({ unitPrice: 10.5, quantity: one })).toThrow(RangeError);
    expect(() => lineTotal({ unitPrice: -100, quantity: one })).toThrow(RangeError);
    expect(() => lineTotal({ unitPrice: 100, quantity: -one })).toThrow(RangeError);
    expect(() => lineTotal({ unitPrice: Number.NaN, quantity: one })).toThrow(RangeError);
  });
});

describe("billTotals", () => {
  test("an empty bill is zero", () => {
    expect(billTotals({ lines: [] }).grandTotal).toBe(0);
  });

  test("a full bill, worked out by hand", () => {
    // Rice 1.5 kg at Rs 320 = 480. Oil 2 at Rs 545 = 1,090, less Rs 40 = 1,050.
    // Together 1,530. Bill discount 10% = 153, so rice 432 and oil 945.
    // Tax 18% on oil only = 170.10. Delivery 100.
    // 432 + 945 + 170.10 + 100 = 1,647.10, rounded to 1,647.
    const bill = billTotals({
      lines: [
        { unitPrice: 32_000, quantity: 1500 },
        {
          unitPrice: 54_500,
          quantity: 2 * one,
          discount: { kind: "amount", amount: 4_000 },
          taxRate: 1800,
        },
      ],
      discount: { kind: "percent", rate: 1000 },
      charges: 10_000,
    });
    expect(bill.subtotal).toBe(157_000);
    expect(bill.discount).toBe(19_300);
    expect(bill.tax).toBe(17_010);
    expect(bill.roundOff).toBe(-10);
    expect(bill.grandTotal).toBe(164_700);
    expect(bill.lines.map((line) => line.taxable)).toEqual([43_200, 94_500]);
  });

  test("rounds to the nearest rupee, up or down", () => {
    const bill = (unitPrice: number) => billTotals({ lines: [{ unitPrice, quantity: one }] });
    expect(bill(10_049)).toMatchObject({ grandTotal: 10_000, roundOff: -49 });
    expect(bill(10_050)).toMatchObject({ grandTotal: 10_100, roundOff: 50 });
  });

  test("rounding can be turned off", () => {
    const bill = billTotals({ lines: [{ unitPrice: 10_049, quantity: one }], roundTo: 1 });
    expect(bill).toMatchObject({ grandTotal: 10_049, roundOff: 0 });
  });

  test("a bill discount that does not divide evenly loses nothing", () => {
    const line = { unitPrice: 10_000, quantity: one };
    const bill = billTotals({ lines: [line, line, line], discount: { kind: "amount", amount: 100 } });
    expect(bill.lines.map((l) => l.billDiscountShare)).toEqual([34, 33, 33]);
  });

  test("2,000 random bills always balance", () => {
    const random = seeded(786);
    const upTo = (max: number) => Math.floor(random() * (max + 1));
    for (let i = 0; i < 2000; i += 1) {
      const input: Bill = {
        lines: Array.from({ length: 1 + upTo(11) }, () => ({
          unitPrice: upTo(5_000_000),
          quantity: upTo(50_000),
          discount:
            upTo(1) === 0
              ? { kind: "amount", amount: upTo(100_000) }
              : { kind: "percent", rate: upTo(10_000) },
          taxRate: upTo(1) === 0 ? 0 : 1800,
        })),
        discount: { kind: "percent", rate: upTo(3000) },
        charges: upTo(50_000),
      };
      const bill = billTotals(input);

      expect(bill.subtotal - bill.discount + bill.tax + bill.charges + bill.roundOff).toBe(bill.grandTotal);
      expect(sum(bill.lines.map((line) => line.total)) + bill.charges + bill.roundOff).toBe(bill.grandTotal);
      expect(bill.grandTotal % 100).toBe(0);
      expect(Math.abs(bill.roundOff)).toBeLessThanOrEqual(50);
      for (const line of bill.lines) {
        expect(Object.values(line).every((v) => Number.isSafeInteger(v) && v >= 0)).toBe(true);
      }
    }
  });
});

describe("allocate", () => {
  test("the parts always add up, and no part is larger than its weight", () => {
    const weights = [1, 1, 1, 7, 0, 90];
    for (let total = 0; total <= 100; total += 1) {
      const parts = allocate(total, weights);
      expect(sum(parts)).toBe(total);
      parts.forEach((part, i) => expect(part).toBeLessThanOrEqual(weights[i]!));
    }
  });
});

describe("settleBill", () => {
  test("exact cash", () => {
    expect(settleBill(50_000, { cash: 50_000 })).toEqual({ paid: 50_000, change: 0, balance: 0 });
  });
  test("extra cash comes back as change", () => {
    expect(settleBill(48_000, { cash: 50_000 })).toEqual({ paid: 48_000, change: 2_000, balance: 0 });
  });
  test("a part payment sends the rest to khata", () => {
    expect(settleBill(48_000, { cash: 20_000 })).toEqual({ paid: 20_000, change: 0, balance: 28_000 });
  });
  test("cash and JazzCash together", () => {
    expect(settleBill(48_000, { cash: 20_000, other: 30_000 })).toEqual({
      paid: 48_000,
      change: 2_000,
      balance: 0,
    });
  });
  test("a card or wallet cannot pay more than the bill", () => {
    expect(() => settleBill(48_000, { other: 50_000 })).toThrow(RangeError);
  });
});

describe("purchaseTotals", () => {
  test("freight and discount become part of each item's cost", () => {
    // 24 oil at Rs 500 = 12,000. 10 tea at Rs 400 = 4,000. Discount 1,600, freight 800.
    // Oil: 12,000 - 1,200 + 600. Tea: 4,000 - 400 + 200.
    const purchase = purchaseTotals({
      lines: [
        { unitPrice: 50_000, quantity: 24 * one },
        { unitPrice: 40_000, quantity: 10 * one },
      ],
      discount: { kind: "percent", rate: 1000 },
      charges: 80_000,
    });
    expect(purchase.lines.map((line) => line.total)).toEqual([1_140_000, 380_000]);
    expect(purchase.grandTotal).toBe(1_520_000);
  });

  test("freight on free goods is not lost", () => {
    const purchase = purchaseTotals({ lines: [{ unitPrice: 0, quantity: 5 * one }], charges: 10_000 });
    expect(purchase.lines[0]!.total).toBe(10_000);
  });
});

describe("refundShare", () => {
  test("returning one by one gives back exactly what was paid", () => {
    const paid = 10_000; // Rs 100 for 3 pieces
    const parts = [0, 1, 2].map((before) => refundShare(paid, 3 * one, before * one, one));
    expect(parts).toEqual([3333, 3334, 3333]);
    expect(sum(parts)).toBe(paid);
  });
  test("cannot return more than was bought", () => {
    expect(() => refundShare(10_000, 3 * one, 2 * one, 2 * one)).toThrow(RangeError);
  });
});

describe("profit", () => {
  test("profit and loss", () => {
    expect(profit(109_000, 98_000)).toBe(11_000);
    expect(profit(90_000, 98_000)).toBe(-8_000);
  });
});

describe("showing and reading amounts", () => {
  test("formatMoney", () => {
    expect(formatMoney(0)).toBe("Rs 0");
    expect(formatMoney(125_000)).toBe("Rs 1,250");
    expect(formatMoney(125_005)).toBe("Rs 1,250.05");
    expect(formatMoney(-125_000)).toBe("-Rs 1,250");
    expect(formatMoney(12_500_000, "lakh")).toBe("Rs 1,25,000");
  });
  test("formatQuantity", () => {
    expect([1000, 1500, 250, 1].map(formatQuantity)).toEqual(["1", "1.5", "0.25", "0.001"]);
  });
  test("parseMoney", () => {
    expect(parseMoney("1,250.50")).toBe(125_050);
    expect(parseMoney("10.5")).toBe(1_050);
    expect(parseMoney("۱۲۵۰")).toBe(125_000);
    for (const bad of ["", "abc", "-5", "1.234", "1.2.3", "1e5"]) expect(parseMoney(bad)).toBeNull();
  });
  test("parseQuantity", () => {
    expect(parseQuantity("1.5")).toBe(1500);
    expect(parseQuantity("0.0001")).toBeNull();
  });
  test("parseDiscount", () => {
    expect(parseDiscount("")).toBeNull();
    expect(parseDiscount("50")).toEqual({ kind: "amount", amount: 5_000 });
    expect(parseDiscount("5%")).toEqual({ kind: "percent", rate: 500 });
    expect(parseDiscount("2.5٪")).toEqual({ kind: "percent", rate: 250 });
    for (const bad of ["x", "101%", "-5", "%"]) expect(parseDiscount(bad)).toBeUndefined();
  });
  test("what we show can be read back", () => {
    for (const paisa of [0, 1, 99, 100, 125_050, 99_999_999]) {
      expect(parseMoney(formatMoney(paisa).replace("Rs ", ""))).toBe(paisa);
    }
  });
});

/** A fixed random sequence, so a failing test fails the same way every time. */
function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1_103_515_245 + 12_345) % 2_147_483_648;
    return state / 2_147_483_648;
  };
}

describe("sums below a list", () => {
  test("what came in and what went out are kept apart", () => {
    expect(inAndOut([5000, -2000, 0, 300, -50])).toEqual({ in: 5300, out: 2050 });
    expect(inAndOut([])).toEqual({ in: 0, out: 0 });
  });

  test("a cancelled bill counts for nothing", () => {
    const bills = [
      { grandTotal: 10000, received: 4000, cancelledAt: null },
      { grandTotal: 5000, received: 5000, cancelledAt: null },
      { grandTotal: 99900, received: 0, cancelledAt: "2026-12-24T10:00:00Z" },
    ];
    expect(sumBills(bills)).toEqual({ count: 2, total: 15000, unpaid: 6000 });
  });
});

test("a discount is written the way it is typed", () => {
  for (const typed of ["50", "12.50", "5%", "2.50%"]) expect(discountText(parseDiscount(typed)!)).toBe(typed);
  expect(discountText(null)).toBe("");
});

describe("what a shop pays us", () => {
  test("a plan, the mobile app, or both", () => {
    expect(planPrice({ plan: "basic", withApp: false }, "month")).toBe(799_00);
    expect(planPrice({ plan: "basic", withApp: true }, "month")).toBe(1_099_00);
    expect(planPrice({ plan: null, withApp: true }, "month")).toBe(300_00);
    expect(planPrice({ plan: "pro", withApp: true }, "year")).toBe(32_990_00);
  });
});
