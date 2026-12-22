"use client";

import { useLocale } from "next-intl";
import { useState } from "react";
import type { PublicItem, PublicStore } from "@/server/services/store";
import { billTotals } from "@/shared/money";

/** What the visitor has chosen, and what it will cost with tax and delivery. */
export function useBasket(store: PublicStore) {
  const [counts, setCounts] = useState<Record<string, number>>({});

  const lines = store.items.flatMap((item) => {
    const count = counts[item.id] ?? 0;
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
    countOf: (itemId: string) => counts[itemId] ?? 0,
    set: (itemId: string, count: number) => setCounts((old) => ({ ...old, [itemId]: Math.max(count, 0) })),
    clear: () => setCounts({}),
  };
}

export type BasketState = ReturnType<typeof useBasket>;

/** The Urdu name on the Urdu page, if the shop wrote one. */
export function useItemName() {
  const locale = useLocale();
  return (item: PublicItem) => (locale === "ur" ? (item.nameUr ?? item.name) : item.name);
}
