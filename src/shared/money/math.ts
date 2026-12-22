/**
 * Whole-number maths. Money never touches a decimal, so it never drifts.
 *
 * Paisa:       Rs 10.50  is 1050
 * Thousandths: 1.5 kg    is 1500, and 1 piece is 1000
 * Basis points: 18%      is 1800
 */
export type Paisa = number;
export type Thousandths = number;
export type BasisPoints = number;

/** Stops a decimal, a negative or a broken number from entering any calculation. */
export function assertWhole(value: number, name: string): void {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new RangeError(`${name} must be a whole number of zero or more, got ${value}`);
  }
}

/** a × b ÷ c, rounded to the nearest whole number. Exactly half rounds up. */
export function multiplyDivide(a: number, b: number, c: number): number {
  const result = (BigInt(a) * BigInt(b) * 2n + BigInt(c)) / (BigInt(c) * 2n);
  const number = Number(result);
  assertWhole(number, "result");
  return number;
}

/**
 * Splits a total across weights so that the parts always add up to the total.
 * The paisa left over from rounding go to the largest remainders.
 */
export function allocate(total: number, weights: number[]): number[] {
  const sum = weights.reduce((a, b) => a + b, 0);
  if (total === 0 || sum === 0) return weights.map(() => 0);

  const parts = weights.map((weight, index) => {
    const product = BigInt(total) * BigInt(weight);
    return { index, share: Number(product / BigInt(sum)), remainder: product % BigInt(sum) };
  });

  let left = total - parts.reduce((a, part) => a + part.share, 0);
  const byRemainder = [...parts].sort((a, b) =>
    a.remainder === b.remainder ? a.index - b.index : a.remainder > b.remainder ? -1 : 1,
  );
  for (const part of byRemainder) {
    if (left === 0) break;
    part.share += 1;
    left -= 1;
  }
  return parts.map((part) => part.share);
}
