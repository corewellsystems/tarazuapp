import { parseMoney, parseQuantity } from "@/shared/money";
import { units, type Unit } from "@/shared/units";

export type ImportRow = {
  name: string;
  nameUr: string | null;
  category: string | null;
  brand: string | null;
  unit: Unit;
  salePrice: number;
  barcode: string | null;
  quantity: number;
  unitCost: number;
};
export type Problem = { row: number; reason: "importNoName" | "importNoPrice" };

/** Names people use for each column. The first is the one in our sample sheet. */
const columnNames: Record<keyof ImportRow, string[]> = {
  name: ["name", "item", "item name", "product", "product name", "نام"],
  nameUr: ["name in urdu", "urdu name", "urdu", "اردو نام"],
  category: ["category", "group", "قسم"],
  brand: ["brand", "company", "برانڈ"],
  unit: ["unit", "sold by"],
  salePrice: ["sale price", "price", "rate", "retail price", "selling price", "قیمت"],
  barcode: ["barcode", "bar code", "code", "sku", "بارکوڈ"],
  quantity: ["stock", "quantity", "qty", "opening stock", "op. stock", "اسٹاک"],
  unitCost: ["cost", "cost price", "purchase price", "op. avg cost", "لاگت"],
};

const text = (value: unknown) => (value === null || value === undefined ? "" : String(value).trim());

function readUnit(value: unknown): Unit {
  const word = text(value).toLowerCase().replace(/s$/, "");
  const others: Record<string, Unit> = { pc: "piece", pce: "piece", kilogram: "kg", liter: "litre", l: "litre", meter: "metre", m: "metre", ft: "foot", feet: "foot", packet: "pack", dz: "dozen" };
  return units.find((unit) => unit === word) ?? others[word] ?? "piece";
}

/**
 * Turns an Excel sheet into items. The columns can be in any order. A row with
 * a problem is listed, not guessed at. Null means the sheet has no usable header.
 */
export function readSheet(sheet: unknown[][]): { rows: ImportRow[]; problems: Problem[] } | null {
  const [header, ...body] = sheet;
  const titles = (header ?? []).map((title) => text(title).toLowerCase());
  const places = Object.fromEntries(
    Object.entries(columnNames).map(([field, names]) => [field, titles.findIndex((title) => names.includes(title))]),
  ) as Record<keyof ImportRow, number>;
  if (places.name < 0 || places.salePrice < 0) return null;

  const rows: ImportRow[] = [];
  const problems: Problem[] = [];
  body.forEach((cells, index) => {
    const cell = (field: keyof ImportRow) => (places[field] < 0 ? "" : text(cells[places[field]]));
    if (cells.every((value) => text(value) === "")) return;
    const row = index + 2; // Excel counts from 1, and the first row is the header.
    const name = cell("name");
    const salePrice = parseMoney(cell("salePrice").replace(/^rs\.?\s*/i, ""));
    if (!name) return problems.push({ row, reason: "importNoName" });
    if (salePrice === null) return problems.push({ row, reason: "importNoPrice" });
    rows.push({
      name: name.slice(0, 120),
      nameUr: cell("nameUr") || null,
      category: cell("category") || null,
      brand: cell("brand") || null,
      unit: readUnit(cell("unit")),
      salePrice,
      barcode: cell("barcode") || null,
      quantity: parseQuantity(cell("quantity")) ?? 0,
      unitCost: parseMoney(cell("unitCost").replace(/^rs\.?\s*/i, "")) ?? 0,
    });
  });
  return { rows, problems };
}
