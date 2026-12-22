type Priced = {
  salePrice: number;
  packs: { id: string; salePrice: number }[];
  /** Special prices, by price list ID. */
  listPrices: Record<string, number>;
};

/** What one customer pays: the pack's own price, then their price list, then the normal price. */
export function priceFor(item: Priced, packId: string | null, priceListId: string | null | undefined): number {
  if (packId) return item.packs.find((pack) => pack.id === packId)?.salePrice ?? item.salePrice;
  return (priceListId ? item.listPrices[priceListId] : undefined) ?? item.salePrice;
}
