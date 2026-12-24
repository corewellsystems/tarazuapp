"use client";

import { useLocale } from "next-intl";
import { nameIn } from "@/logic/item-name";
import type { PublicItem, PublicStore } from "@/server/services/store";
import { billTotals } from "@/shared/money";
import { saveCounts, savedCounts, useSavedCounts } from "./basket-memory";

/** What the visitor has chosen, and what it will cost with tax and delivery. */
export function useBasket(store: PublicStore) {
  const counts = useSavedCounts(store.slug);
  // The basket may be from last week, so never more than what is in stock today.
  const countOf = (item: PublicItem) => Math.min(counts[item.id] ?? 0, item.available === null ? Infinity : Math.floor(item.available / 1000));

  const lines = store.items.flatMap((item) => {
    const count = countOf(item);
    return count > 0 ? [{ item, count, quantity: count * 1000 }] : [];
  });
  const forBill = lines.map(({ item, quantity }) => ({ unitPrice: item.price, quantity, taxRate: item.taxRate }));
  const itemsTotal = billTotals({ lines: forBill }).subtotal;
  const isFree = store.freeDeliveryFrom !== null && itemsTotal >= store.freeDeliveryFrom;
  const deliveryFee = isFree || lines.length === 0 ? 0 : store.deliveryFee;

  return {
    lines,
    count: lines.reduce((sum, line) => sum + line.count, 0),
    itemsTotal,
    deliveryFee,
    bill: billTotals({ lines: forBill, charges: deliveryFee, roundTo: store.roundTo }),
    /** How much more to buy before the order can be placed, and before delivery is free. */
    toMinimum: Math.max(store.minimumOrder - itemsTotal, 0),
    toFree: store.freeDeliveryFrom !== null && store.deliveryFee > 0 ? Math.max(store.freeDeliveryFrom - itemsTotal, 0) : 0,
    /** Delivery would cost something, but this order is large enough. */
    isFree: isFree && store.deliveryFee > 0,
    countOf,
    set: (itemId: string, count: number) => saveCounts(store.slug, { ...savedCounts(store.slug), [itemId]: Math.max(count, 0) }),
    clear: () => saveCounts(store.slug, {}),
  };
}

export type BasketState = ReturnType<typeof useBasket>;

/** The Urdu name on the Urdu page, if the shop wrote one. */
export function useItemName() {
  const locale = useLocale();
  return (item: Pick<PublicItem, "name" | "nameUr">) => nameIn(locale, item);
}
