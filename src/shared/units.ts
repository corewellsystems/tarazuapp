import { multiplyDivide } from "./money/index.ts";

/** How an item is counted. Weighed and measured items can be sold in parts. */
export const units = ["piece", "kg", "litre", "metre", "foot", "pack", "dozen", "pair"] as const;
export type Unit = (typeof units)[number];

const partUnits: readonly Unit[] = ["kg", "litre", "metre", "foot"];

export function sellsInParts(unit: Unit): boolean {
  return partUnits.includes(unit);
}

/** Cloth lengths in tenths of a millimetre, so that every one is a whole number. */
export const clothLengths = { gaz: 9144, metre: 10_000, foot: 3048, inch: 254 } as const;
export type ClothLength = keyof typeof clothLengths;

/** A length in one unit, as the same length in another. */
export function changeLength(length: number, from: ClothLength, to: ClothLength): number {
  return multiplyDivide(length, clothLengths[from], clothLengths[to]);
}
