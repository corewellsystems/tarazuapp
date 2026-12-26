import { describe, expect, test } from "vitest";
import { changeLength, clothLengths } from "../units.ts";
import { cashTotal, costOfOne, earnings, lineTotal, priceForSize, priceWithMarkup, quantityFor } from "./index.ts";

describe("rate and weight", () => {
  test("Rs 50 at Rs 320 a kilo is 156 grams", () => {
    expect(quantityFor(50_00, 320_00)).toBe(156);
  });

  test("a weight worked out from money costs that money again, to the nearest rupee", () => {
    for (const amount of [10_00, 20_00, 50_00, 100_00, 500_00]) {
      const cost = lineTotal({ unitPrice: 320_00, quantity: quantityFor(amount, 320_00) }).gross;
      expect(Math.abs(cost - amount)).toBeLessThan(100);
    }
  });
});

describe("profit", () => {
  test("bought at 80 and sold at 100 is 20 percent of the price and 25 percent of the cost", () => {
    expect(earnings(100_00, 80_00)).toEqual({ profit: 20_00, margin: 2000, markup: 2500 });
  });

  test("a loss is less than zero", () => {
    expect(earnings(80_00, 100_00)).toEqual({ profit: -20_00, margin: -2500, markup: -2000 });
  });

  test("a price with 25 percent on top gives that markup back", () => {
    expect(priceWithMarkup(80_00, 2500)).toBe(100_00);
    expect(earnings(priceWithMarkup(80_00, 2500), 80_00).markup).toBe(2500);
  });

  test("a carton of 24 for Rs 2,400 with Rs 120 freight costs Rs 105 a piece", () => {
    expect(costOfOne(2_520_00, 24_000)).toBe(105_00);
  });
});

describe("cloth", () => {
  test("one gaz is 0.914 metre and 36 inches", () => {
    expect(changeLength(1000, "gaz", "metre")).toBe(914);
    expect(changeLength(1000, "gaz", "inch")).toBe(36_000);
    expect(changeLength(1000, "metre", "gaz")).toBe(1094);
  });

  test("Rs 500 a metre is Rs 457.20 a gaz", () => {
    expect(priceForSize(500_00, clothLengths.metre, clothLengths.gaz)).toBe(457_20);
  });
});

test("a drawer is counted by its notes and coins", () => {
  expect(cashTotal({ 5000: 2, 1000: 3, 500: 0, 10: 7 }, 25_00)).toBe(13_095_00);
  expect(cashTotal({})).toBe(0);
});
