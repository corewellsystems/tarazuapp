import { useState } from "react";
import { uuidv7 } from "uuidv7";
import type { ItemInput } from "@/server/services/items";
import { makeBarcode } from "@/shared/barcode";
import { amountText, formatQuantity, multiplyDivide, parseMoney, parseQuantity } from "@/shared/money";
import type { Unit } from "@/shared/units";

export type PackText = { id: string; name: string; size: string; price: string; barcode: string };

/** What is in the boxes, as typed. */
type Texts = {
  name: string;
  nameUr: string;
  category: string;
  brand: string;
  unit: Unit;
  price: string;
  barcodes: string[];
  openingQuantity: string;
  openingCost: string;
  lowStock: string;
  tax: string;
  tracksStock: boolean;
  imageKey: string | null;
  active: boolean;
  packs: PackText[];
  variant: string;
};

const blank: Texts = {
  name: "",
  nameUr: "",
  category: "",
  brand: "",
  unit: "piece",
  price: "",
  barcodes: [""],
  openingQuantity: "",
  openingCost: "",
  lowStock: "",
  tax: "",
  tracksStock: true,
  imageKey: null,
  active: true,
  packs: [],
  variant: "",
};

export type SavedItem = Omit<ItemInput, "opening">;

function textsOf(item: SavedItem): Texts {
  return {
    ...blank,
    name: item.name,
    nameUr: item.nameUr ?? "",
    category: item.category ?? "",
    brand: item.brand ?? "",
    unit: item.unit,
    price: amountText(item.salePrice),
    barcodes: item.barcodes.length ? item.barcodes : [""],
    lowStock: item.lowStockAt ? formatQuantity(item.lowStockAt) : "",
    tax: item.taxRate ? amountText(item.taxRate) : "",
    tracksStock: item.tracksStock,
    imageKey: item.imageKey,
    active: item.active,
    packs: item.packs.map((pack) => ({
      id: pack.id,
      name: pack.name,
      size: formatQuantity(pack.size),
      price: amountText(pack.salePrice),
      barcode: pack.barcode ?? "",
    })),
    variant: item.variant ?? "",
  };
}

type ItemFormInput = {
  /** The item being changed. */
  saved?: SavedItem;
  /** The main item, when adding a size or colour of it. */
  parent?: { id: string; name: string; item: SavedItem };
};

/** Everything typed on the item form, and the item it makes. */
export function useItemForm({ saved, parent }: ItemFormInput) {
  const [texts, setTexts] = useState<Texts>(() =>
    saved ? textsOf(saved) : parent ? { ...textsOf(parent.item), barcodes: [""], packs: [], imageKey: null } : blank,
  );
  const [wrong, setWrong] = useState<Set<string>>(new Set());
  const set = (patch: Partial<Texts>) => setTexts((old) => ({ ...old, ...patch }));

  /** Null when something must be fixed first. */
  function read(): ItemInput | null {
    const problems = new Set<string>();
    const need = (name: string, value: number | null) => {
      if (value === null) problems.add(name);
      return value ?? 0;
    };
    const optional = (text: string, parse: (text: string) => number | null, name: string) => (text.trim() ? need(name, parse(text)) : 0);

    const name = parent && texts.variant.trim() ? `${parent.name} ${texts.variant.trim()}` : texts.name.trim();
    if (!name) problems.add("name");
    if (parent && !texts.variant.trim()) problems.add("variant");
    const salePrice = need("salePrice", parseMoney(texts.price));
    const openingQuantity = saved ? 0 : optional(texts.openingQuantity, parseQuantity, "openingQuantity");
    const openingCost = saved ? 0 : optional(texts.openingCost, parseMoney, "openingCost");
    const packs = texts.packs.map((pack, index) => {
      if (!pack.name.trim()) problems.add(`pack-name-${index}`);
      return {
        id: pack.id,
        name: pack.name.trim(),
        size: need(`pack-size-${index}`, parseQuantity(pack.size) || null),
        salePrice: need(`pack-price-${index}`, parseMoney(pack.price)),
        barcode: pack.barcode.trim() || null,
      };
    });
    const input: ItemInput = {
      id: saved?.id ?? uuidv7(),
      name,
      nameUr: texts.nameUr.trim() || null,
      category: texts.category.trim() || null,
      brand: texts.brand.trim() || null,
      parentId: saved?.parentId ?? parent?.id ?? null,
      variant: texts.variant.trim() || null,
      unit: texts.unit,
      salePrice,
      taxRate: optional(texts.tax, parseMoney, "taxRate"),
      lowStockAt: optional(texts.lowStock, parseQuantity, "lowStockAt"),
      tracksStock: texts.tracksStock,
      imageKey: texts.imageKey,
      active: texts.active,
      barcodes: [...new Set(texts.barcodes.map((code) => code.trim()).filter(Boolean))],
      packs,
      opening: openingQuantity > 0 ? { quantity: openingQuantity, cost: multiplyDivide(openingCost, openingQuantity, 1000) } : null,
    };
    setWrong(problems);
    return problems.size ? null : input;
  }

  const setPack = (index: number, patch: Partial<PackText>) => set({ packs: texts.packs.map((pack, i) => (i === index ? { ...pack, ...patch } : pack)) });

  return {
    texts,
    set,
    read,
    isWrong: wrong.size > 0,
    /** Which box must be fixed first, and why. */
    problem: (name: string, empty: boolean) => (wrong.has(name) ? (empty ? "required" : "amountInvalid") : undefined) as "required" | "amountInvalid" | undefined,
    setBarcode: (index: number, code: string) => set({ barcodes: texts.barcodes.map((old, i) => (i === index ? code : old)) }),
    addBarcode: () => set({ barcodes: [...texts.barcodes, ""] }),
    addMadeBarcode: () => set({ barcodes: [...texts.barcodes.filter(Boolean), makeBarcode()] }),
    setPack,
    addPack: () => set({ packs: [...texts.packs, { id: uuidv7(), name: "", size: "", price: "", barcode: "" }] }),
    removePack: (index: number) => set({ packs: texts.packs.filter((_, i) => i !== index) }),
    /** An empty form for the next item, which is often in the same category. */
    startNext: () => setTexts({ ...blank, category: texts.category, unit: texts.unit }),
  };
}
