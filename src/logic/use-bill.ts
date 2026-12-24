"use client";

import { useState } from "react";
import { uuidv7 } from "uuidv7";
import type { CatalogItem } from "@/server/services/items";
import type { PartyRow } from "@/server/services/parties";
import { billTotals, parseDiscount, parseMoney, type Discount } from "@/shared/money";
import { priceFor } from "@/shared/price";
import { takenFromShelf } from "@/shared/shelf";

/** The part of a customer that a bill needs. */
export type PickedParty = Pick<PartyRow, "id" | "name" | "phone" | "balance" | "priceListId" | "creditDays">;

export type BillLine = {
  key: string;
  item: CatalogItem;
  packId: string | null;
  quantity: number;
  unitPrice: number;
  discount: Discount | null;
  /** The price was typed by hand, so choosing a customer does not change it. */
  hasOwnPrice: boolean;
};

export type Extras = { discount: string; charges: string; note: string };
const noExtras: Extras = { discount: "", charges: "", note: "" };

/** What is kept when a bill is put on hold, or opened again to correct it. */
export type BillContent = {
  lines: Pick<BillLine & { itemId: string }, "itemId" | "packId" | "quantity" | "unitPrice" | "discount">[];
  party: PickedParty | null;
  extras: Extras;
};

/** An item the bill needs more of than there is. */
export type Shortage = { item: CatalogItem; needed: number };

/** The bill on the screen. Every total comes from the money module. */
export function useBill(roundTo: number) {
  const [lines, setLines] = useState<BillLine[]>([]);
  const [party, setPartyState] = useState<PickedParty | null>(null);
  const [extras, setExtras] = useState<Extras>(noExtras);

  const discount = parseDiscount(extras.discount);
  const charges = extras.charges.trim() === "" ? 0 : parseMoney(extras.charges);
  const totals = billTotals({
    lines: lines.map((line) => ({
      unitPrice: line.unitPrice,
      quantity: line.quantity,
      discount: line.discount ?? undefined,
      taxRate: line.item.taxRate,
    })),
    discount: discount ?? undefined,
    charges: charges ?? 0,
    roundTo,
  });

  // An item can be on two lines, such as a carton and some single pieces.
  const items = [...new Map(lines.map((line) => [line.item.id, line.item])).values()];
  const taken = takenFromShelf(lines.map(({ item, packId, quantity }) => ({ itemId: item.id, packId, quantity })), items);
  const shortages: Shortage[] = items.flatMap((item) => {
    const needed = taken.get(item.id)!;
    return item.tracksStock && needed > item.stock ? [{ item, needed }] : [];
  });

  return {
    lines,
    party,
    extras,
    totals,
    shortages,
    discount: discount ?? null,
    charges: charges ?? 0,
    wrongDiscount: discount === undefined,
    wrongCharges: charges === null,

    /** Scanning the same item again adds one more to its line. */
    add(item: CatalogItem, packId: string | null = null) {
      setLines((old) => {
        const same = old.find((line) => line.item.id === item.id && line.packId === packId && !line.discount);
        if (same) return old.map((line) => (line === same ? { ...line, quantity: line.quantity + 1000 } : line));
        const unitPrice = priceFor(item, packId, party?.priceListId);
        return [{ key: uuidv7(), item, packId, quantity: 1000, unitPrice, discount: null, hasOwnPrice: false }, ...old];
      });
    },

    change(key: string, patch: Partial<Pick<BillLine, "quantity" | "unitPrice" | "discount">>) {
      setLines((old) =>
        old.map((line) => (line.key === key ? { ...line, ...patch, hasOwnPrice: line.hasOwnPrice || "unitPrice" in patch } : line)),
      );
    },

    changePack(key: string, packId: string | null) {
      setLines((old) =>
        old.map((line) =>
          line.key === key ? { ...line, packId, unitPrice: priceFor(line.item, packId, party?.priceListId), hasOwnPrice: false } : line,
        ),
      );
    },

    remove(key: string) {
      setLines((old) => old.filter((line) => line.key !== key));
    },

    setParty(next: PickedParty | null) {
      setPartyState(next);
      setLines((old) =>
        old.map((line) => (line.hasOwnPrice ? line : { ...line, unitPrice: priceFor(line.item, line.packId, next?.priceListId) })),
      );
    },

    setExtras: (patch: Partial<Extras>) => setExtras((old) => ({ ...old, ...patch })),

    clear() {
      setLines([]);
      setPartyState(null);
      setExtras(noExtras);
    },

    content: (): BillContent => ({
      lines: lines.map((line) => ({
        itemId: line.item.id,
        packId: line.packId,
        quantity: line.quantity,
        unitPrice: line.unitPrice,
        discount: line.discount,
      })),
      party,
      extras,
    }),

    /** Opens a held or old bill. Items that are no longer sold are left out. */
    open(content: BillContent, items: CatalogItem[]) {
      setLines(
        content.lines.flatMap(({ itemId, ...line }) => {
          const item = items.find((one) => one.id === itemId);
          return item ? [{ ...line, key: uuidv7(), item, hasOwnPrice: true }] : [];
        }),
      );
      setPartyState(content.party);
      setExtras(content.extras);
    },
  };
}

export type Bill = ReturnType<typeof useBill>;
