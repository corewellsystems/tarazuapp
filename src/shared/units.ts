/** How an item is counted. Weighed and measured items can be sold in parts. */
export const units = ["piece", "kg", "litre", "metre", "foot", "pack", "dozen", "pair"] as const;
export type Unit = (typeof units)[number];

const partUnits: readonly Unit[] = ["kg", "litre", "metre", "foot"];

export function sellsInParts(unit: Unit): boolean {
  return partUnits.includes(unit);
}
