import type { CatalogItem } from "@/server/services/items";

export type FoundItem = { item: CatalogItem; packId: string | null };

const nameHas = (item: CatalogItem, text: string) => item.name.toLowerCase().includes(text) || Boolean(item.nameUr?.includes(text));

export const categoriesOf = (items: CatalogItem[]) => [...new Set(items.flatMap((item) => item.category ?? []))].sort();

/** Every barcode, so a scan is found at once however long the list is. */
export function barcodesOf(items: CatalogItem[]): Map<string, FoundItem> {
  const codes = new Map<string, FoundItem>();
  for (const item of items) {
    for (const code of item.barcodes) codes.set(code, { item, packId: null });
    for (const pack of item.packs) if (pack.barcode) codes.set(pack.barcode, { item, packId: pack.id });
  }
  return codes;
}

/** The items to show for what was typed. No category means all of them. */
export function searchItems(items: CatalogItem[], typed: string, category = ""): CatalogItem[] {
  const text = typed.trim().toLowerCase();
  return items.filter((item) => (!category || item.category === category) && (!text || nameHas(item, text) || item.barcodes.some((code) => code.includes(text))));
}

/** The one item meant by a scan, or by a typed name that fits only one. "none" when nothing fits. */
export function itemFor(items: CatalogItem[], codes: Map<string, FoundItem>, entered: string): FoundItem | "none" | null {
  const text = entered.trim();
  if (!text) return null;
  const exact = codes.get(text);
  if (exact) return exact;
  const named = items.filter((item) => nameHas(item, text.toLowerCase()));
  if (named.length === 0) return "none";
  return named.length === 1 ? { item: named[0]!, packId: null } : null;
}
