import { expect, test } from "vitest";
import { changeShelf, takenFromShelf } from "./shelf.ts";

const cola = { id: "cola", stock: 30_000, packs: [{ id: "carton", size: 12_000 }] };
const rice = { id: "rice", stock: 5_000, packs: [] };
const lines = [
  { itemId: "cola", packId: "carton", quantity: 2_000 },
  { itemId: "cola", packId: null, quantity: 3_000 },
  { itemId: "rice", packId: null, quantity: 1_500 },
];

test("cartons and single pieces of one item are counted together", () => {
  expect([...takenFromShelf(lines, [cola, rice])]).toEqual([["cola", 27_000], ["rice", 1_500]]);
});

test("selling takes from the shelf, and putting back restores it", () => {
  const sold = changeShelf([cola, rice], lines, "sell");
  expect(sold.map((item) => item.stock)).toEqual([3_000, 3_500]);
  expect(changeShelf(sold, lines, "put back")).toEqual([cola, rice]);
});
