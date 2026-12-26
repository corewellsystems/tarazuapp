import { profit } from "./bill.ts";
import { multiplyDivide, type BasisPoints, type Paisa, type Thousandths } from "./math.ts";

/** How much an amount buys. Rs 50 at Rs 320 a kilo is 156 grams. */
export function quantityFor(amount: Paisa, unitPrice: Paisa): Thousandths {
  return multiplyDivide(amount, 1000, unitPrice);
}

/** What one costs, when many were bought together. */
export function costOfOne(total: Paisa, quantity: Thousandths): Paisa {
  return multiplyDivide(total, 1000, quantity);
}

/** A price for one size, as the price for another. Both sizes are whole numbers of the same small unit. */
export function priceForSize(price: Paisa, size: number, otherSize: number): Paisa {
  return multiplyDivide(price, otherSize, size);
}

const partOf = (part: number, whole: Paisa): BasisPoints => Math.sign(part) * multiplyDivide(Math.abs(part), 10_000, whole);

/** What a price leaves: in money, as a part of the price (margin), and as a part of the cost (markup). Less than zero is a loss. */
export function earnings(sale: Paisa, cost: Paisa): { profit: number; margin: BasisPoints; markup: BasisPoints } {
  const left = profit(sale, cost);
  return { profit: left, margin: partOf(left, sale), markup: partOf(left, cost) };
}

/** The price that adds this much on top of the cost. */
export function priceWithMarkup(cost: Paisa, markup: BasisPoints): Paisa {
  return cost + multiplyDivide(cost, markup, 10_000);
}
