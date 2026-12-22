import { multiplyDivide } from "./money/index.ts";

type Sold = { itemId: string; packId: string | null; quantity: number };
type Shelf = { id: string; stock: number; packs: { id: string; size: number }[] };

/** How much of each item some bill lines take, in the item's own unit. One carton of 12 is 12 pieces. */
export function takenFromShelf(lines: Sold[], items: Pick<Shelf, "id" | "packs">[]): Map<string, number> {
  const taken = new Map<string, number>();
  for (const line of lines) {
    const size = items.find((item) => item.id === line.itemId)?.packs.find((pack) => pack.id === line.packId)?.size ?? 1000;
    taken.set(line.itemId, (taken.get(line.itemId) ?? 0) + multiplyDivide(line.quantity, size, 1000));
  }
  return taken;
}

/** The same items after a bill is sold, or after its goods are put back. */
export function changeShelf<Item extends Shelf>(items: Item[], lines: Sold[], way: "sell" | "put back"): Item[] {
  const taken = takenFromShelf(lines, items);
  const sign = way === "sell" ? -1 : 1;
  return items.map((item) => (taken.has(item.id) ? { ...item, stock: item.stock + sign * taken.get(item.id)! } : item));
}
