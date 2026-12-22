import "server-only";
import { inArray, sql } from "drizzle-orm";
import { uuidv7 } from "uuidv7";
import { z } from "zod";
import { multiplyDivide } from "@/shared/money";
import { units } from "@/shared/units";
import { allowWrite, inBusiness, type Context } from "../auth/context";
import { barcodes, brands, categories, items, stockAdjustments } from "../db/schema";
import { rowsOf, type BusinessDb } from "../db/with-business";
import { record } from "./audit";
import { name, paisa } from "./inputs";

export const importInput = z.object({
  rows: z
    .array(
      z.object({
        name: name,
        nameUr: name.nullable(),
        category: name.nullable(),
        brand: name.nullable(),
        unit: z.enum(units),
        salePrice: paisa,
        barcode: z.string().trim().min(1).max(60).nullable(),
        quantity: z.int().min(0).max(1_000_000_000_000),
        unitCost: paisa,
      }),
    )
    .min(1)
    .max(3000),
});

/** Makes every category or brand in the list that does not exist yet, and gives their IDs. */
async function idsByName(tx: BusinessDb, businessId: string, table: typeof categories | typeof brands, names: (string | null)[]) {
  const wanted = [...new Set(names.filter((one): one is string => one !== null))];
  if (!wanted.length) return new Map<string, string>();
  await tx.insert(table).values(wanted.map((one) => ({ id: uuidv7(), businessId, name: one }))).onConflictDoNothing();
  const rows = await tx.select({ id: table.id, name: table.name }).from(table).where(inArray(table.name, wanted));
  return new Map(rows.map((row) => [row.name, row.id]));
}

/** PostgreSQL allows a limited number of values in one insert, so long lists go in parts. */
async function inParts<Row>(rows: Row[], save: (part: Row[]) => Promise<unknown>) {
  for (let start = 0; start < rows.length; start += 500) await save(rows.slice(start, start + 500));
}

/**
 * Adds many items at once from an Excel sheet. An item whose name or barcode is
 * already saved is left out, so bringing the same sheet twice changes nothing.
 */
export function importItems(context: Context, input: z.infer<typeof importInput>) {
  allowWrite(context, "items.edit");
  return inBusiness(context, async (tx) => {
    const businessId = context.business.id;
    const known = await rowsOf<{ key: string }>(tx, sql`select lower(name) as key from items union all select code from barcodes`);
    const taken = new Set(known.map((row) => row.key));
    const fresh = input.rows.filter((row) => {
      const keys = [row.name.toLowerCase(), ...(row.barcode ? [row.barcode] : [])];
      if (keys.some((key) => taken.has(key))) return false;
      keys.forEach((key) => taken.add(key));
      return true;
    });

    const categoryIds = await idsByName(tx, businessId, categories, fresh.map((row) => row.category));
    const brandIds = await idsByName(tx, businessId, brands, fresh.map((row) => row.brand));
    const rows = fresh.map((row) => ({ ...row, id: uuidv7() }));

    await inParts(rows, (part) =>
      tx.insert(items).values(
        part.map((row) => ({
          id: row.id,
          businessId,
          name: row.name,
          nameUr: row.nameUr,
          categoryId: row.category ? categoryIds.get(row.category) : null,
          brandId: row.brand ? brandIds.get(row.brand) : null,
          unit: row.unit,
          salePrice: row.salePrice,
        })),
      ),
    );
    await inParts(
      rows.filter((row) => row.barcode),
      (part) => tx.insert(barcodes).values(part.map((row) => ({ id: uuidv7(), businessId, itemId: row.id, code: row.barcode! }))),
    );
    await inParts(
      rows.filter((row) => row.quantity > 0),
      (part) =>
        tx.insert(stockAdjustments).values(
          part.map((row) => ({
            id: uuidv7(),
            businessId,
            branchId: context.branch.id,
            itemId: row.id,
            quantity: row.quantity,
            cost: multiplyDivide(row.unitCost, row.quantity, 1000),
            reason: "opening" as const,
            adjustedAt: new Date(),
            createdBy: context.user.id,
          })),
        ),
    );
    await record(tx, context, "items.imported", undefined, { added: rows.length, skipped: input.rows.length - rows.length });
    return { added: rows.length, skipped: input.rows.length - rows.length };
  });
}
