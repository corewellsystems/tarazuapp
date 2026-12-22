import "server-only";
import { inArray } from "drizzle-orm";
import { z } from "zod";
import { multiplyDivide } from "@/shared/money";
import { sellsInParts } from "@/shared/units";
import { itemPacks, items } from "../db/schema";
import type { BusinessDb } from "../db/with-business";
import { AppError } from "../errors";
import { id, paisa, quantity } from "./inputs";

/** One line someone typed on a bill, purchase or booking. */
export const lineInput = z.object({
  itemId: id,
  packId: id.nullable(),
  quantity: quantity,
  unitPrice: paisa,
});
export type LineInput = z.infer<typeof lineInput>;

/**
 * Finds the saved item behind each line and turns packs into single pieces, so
 * 2 cartons of 12 become 24 pieces of stock.
 */
export async function findLines<Line extends LineInput>(tx: BusinessDb, lines: Line[]) {
  const itemIds = [...new Set(lines.map((line) => line.itemId))];
  const packIds = lines.flatMap((line) => (line.packId ? [line.packId] : []));
  const foundItems = await tx.select().from(items).where(inArray(items.id, itemIds));
  const foundPacks = packIds.length ? await tx.select().from(itemPacks).where(inArray(itemPacks.id, packIds)) : [];

  return lines.map((line) => {
    const item = foundItems.find((one) => one.id === line.itemId);
    const pack = line.packId ? foundPacks.find((one) => one.id === line.packId && one.itemId === line.itemId) : null;
    if (!item || pack === undefined) throw new AppError("not_found", 404);

    // Half a carton or half a soap is a typing mistake. Half a kilo is not.
    const isWhole = line.quantity % 1000 === 0;
    if (!isWhole && (pack || !sellsInParts(item.unit))) throw new AppError("invalid", 422);

    const baseQuantity = pack ? multiplyDivide(line.quantity, pack.size, 1000) : line.quantity;
    return { line, item, pack, baseQuantity };
  });
}
