import { expect, test } from "vitest";
import { readSheet } from "./read-sheet";

test("finds the columns in any order, with the names shops really use", () => {
  const result = readSheet([
    ["Barcode", "Item Name", "Rate", "Op. Stock", "Op. Avg Cost", "Unit"],
    [8964001512345, "Tapal Danedar", "Rs 1,480.50", 24, 430, "pcs"],
    [null, "Basmati Rice", 320, "2.5", 270, "KG"],
  ]);
  expect(result?.problems).toEqual([]);
  expect(result?.rows).toEqual([
    { name: "Tapal Danedar", nameUr: null, category: null, brand: null, unit: "piece", salePrice: 148_050, barcode: "8964001512345", quantity: 24_000, unitCost: 43_000 },
    { name: "Basmati Rice", nameUr: null, category: null, brand: null, unit: "kg", salePrice: 32_000, barcode: null, quantity: 2_500, unitCost: 27_000 },
  ]);
});

test("lists rows with a problem, by their number in Excel, and skips empty ones", () => {
  const result = readSheet([["Name", "Sale price"], ["", 50], [null, null], ["Soap", "abc"], ["Tea", 100]]);
  expect(result?.rows.map((row) => row.name)).toEqual(["Tea"]);
  expect(result?.problems).toEqual([
    { row: 2, reason: "importNoName" },
    { row: 4, reason: "importNoPrice" },
  ]);
});

test("a sheet without a name and a price column is refused", () => {
  expect(readSheet([["Something", "Else"], ["a", "b"]])).toBeNull();
  expect(readSheet([])).toBeNull();
});
