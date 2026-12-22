import "server-only";
import { and, desc, eq, isNull, sql } from "drizzle-orm";
import { uuidv7 } from "uuidv7";
import { z } from "zod";
import { multiplyDivide } from "@/shared/money";
import { adjustmentReasons, removingReasons } from "@/shared/stock";
import { allowRead, allowWrite, inBusiness, type Context } from "../auth/context";
import { items, stockAdjustments, stockTransferItems, stockTransfers, user } from "../db/schema";
import { nextSerial, rowsOf, type BusinessDb } from "../db/with-business";
import { AppError } from "../errors";
import { record } from "./audit";
import { id, note, paisa, quantity } from "./inputs";

export const adjustmentInput = z.object({
  id: id,
  itemId: id,
  reason: z.enum(adjustmentReasons),
  /** For "count": what is really on the shelf. For the rest: how much to add or take away. */
  quantity: z.int().min(0).max(1_000_000_000_000),
  /** Cost of one unit, for stock that is added. Empty uses the last purchase cost. */
  unitCost: paisa.nullable().default(null),
  note: note.nullable().default(null),
});

export async function stockOf(tx: BusinessDb, branchId: string, itemId: string): Promise<number> {
  const [row] = await rowsOf<{ quantity: number }>(
    tx,
    sql`select coalesce(sum(quantity), 0)::bigint as quantity from stock_movements
        where branch_id = ${branchId} and item_id = ${itemId}`,
  );
  return row!.quantity;
}

/** What one unit cost the last time it was bought. Zero if it never was. */
export async function lastUnitCost(tx: BusinessDb, itemId: string): Promise<number> {
  const [row] = await rowsOf<{ cost: number }>(
    tx,
    sql`select round(cost::numeric * 1000 / quantity)::bigint as cost from stock_batches
        where item_id = ${itemId} and cost > 0 order by moved_at desc limit 1`,
  );
  return row?.cost ?? 0;
}

/** Corrects stock for damage, loss, a count and so on. Always says why. */
export function adjustStock(context: Context, input: z.infer<typeof adjustmentInput>) {
  allowWrite(context, "stock.adjust");
  return inBusiness(context, async (tx) => {
    const item = await tx.query.items.findFirst({ where: eq(items.id, input.itemId) });
    if (!item) throw new AppError("not_found", 404);

    const isRemoving = removingReasons.includes(input.reason);
    const change =
      input.reason === "count"
        ? input.quantity - (await stockOf(tx, context.branch.id, input.itemId))
        : isRemoving
          ? -input.quantity
          : input.quantity;
    if (change === 0) return { id: null };

    const unitCost = change > 0 ? (input.unitCost ?? (await lastUnitCost(tx, input.itemId))) : 0;
    await tx
      .insert(stockAdjustments)
      .values({
        id: input.id,
        businessId: context.business.id,
        branchId: context.branch.id,
        itemId: input.itemId,
        quantity: change,
        cost: change > 0 ? multiplyDivide(unitCost, change, 1000) : 0,
        reason: input.reason,
        note: input.note,
        adjustedAt: new Date(),
        createdBy: context.user.id,
      })
      .onConflictDoNothing();
    await record(tx, context, "stock.adjusted", input.itemId, { name: item.name, change: change / 1000, reason: input.reason });
    return { id: input.id };
  });
}

export function listAdjustments(context: Context) {
  allowRead(context, "stock.adjust");
  return inBusiness(context, (tx) =>
    tx
      .select({
        id: stockAdjustments.id,
        at: stockAdjustments.adjustedAt,
        item: items.name,
        quantity: stockAdjustments.quantity,
        reason: stockAdjustments.reason,
        note: stockAdjustments.note,
        person: user.name,
        cancelledAt: stockAdjustments.cancelledAt,
      })
      .from(stockAdjustments)
      .innerJoin(items, eq(items.id, stockAdjustments.itemId))
      .leftJoin(user, eq(user.id, stockAdjustments.createdBy))
      .where(eq(stockAdjustments.branchId, context.branch.id))
      .orderBy(desc(stockAdjustments.adjustedAt))
      .limit(200),
  );
}

export function cancelAdjustment(context: Context, adjustmentId: string, reason: string | null) {
  allowWrite(context, "stock.adjust");
  return inBusiness(context, async (tx) => {
    const { rowCount } = await tx
      .update(stockAdjustments)
      .set({ cancelledAt: new Date(), cancelledBy: context.user.id, cancelReason: reason })
      .where(and(eq(stockAdjustments.id, adjustmentId), isNull(stockAdjustments.cancelledAt)));
    if (!rowCount) throw new AppError("already_cancelled", 409);
    await record(tx, context, "stock.adjustment_cancelled", adjustmentId);
  });
}

// -------------------------------------------------------------------- Transfers

export const transferInput = z.object({
  id: id,
  toBranchId: id,
  note: note.nullable(),
  lines: z.array(z.object({ itemId: id, quantity })).min(1).max(500),
});

/** Moves stock from this branch to another. Both change at the same moment. */
export function makeTransfer(context: Context, input: z.infer<typeof transferInput>) {
  allowWrite(context, "stock.transfer", "transfers");
  if (input.toBranchId === context.branch.id) throw new AppError("same_branch");
  return inBusiness(context, async (tx) => {
    const saved = await tx.query.stockTransfers.findFirst({ where: eq(stockTransfers.id, input.id) });
    if (saved) return { id: saved.id };

    const businessId = context.business.id;
    for (const line of input.lines) {
      const inHand = await stockOf(tx, context.branch.id, line.itemId);
      if (inHand < line.quantity) {
        const item = await tx.query.items.findFirst({ where: eq(items.id, line.itemId) });
        throw new AppError("not_enough_stock", 409, { item: item?.name ?? "" });
      }
    }
    await tx.insert(stockTransfers).values({
      id: input.id,
      businessId,
      serial: await nextSerial(tx, "stock_transfers"),
      fromBranchId: context.branch.id,
      toBranchId: input.toBranchId,
      movedAt: new Date(),
      note: input.note,
      createdBy: context.user.id,
    });
    await tx
      .insert(stockTransferItems)
      .values(input.lines.map((line) => ({ ...line, id: uuidv7(), businessId, transferId: input.id })));
    await record(tx, context, "transfer.made", input.id, { lines: input.lines.length });
    return { id: input.id };
  });
}

export type TransferRow = {
  id: string;
  serial: number;
  at: string;
  from: string;
  to: string;
  note: string | null;
  person: string | null;
  cancelledAt: string | null;
  lines: { item: string; unit: string; quantity: number }[];
};

export function listTransfers(context: Context): Promise<TransferRow[]> {
  allowRead(context, "stock.transfer", "transfers");
  return inBusiness(context, (tx) =>
    rowsOf<TransferRow>(
      tx,
      sql`
        select t.id, t.serial, t.moved_at as at, f.name as "from", o.name as "to", t.note, u.name as person,
          t.cancelled_at as "cancelledAt",
          (select json_agg(json_build_object('item', i.name, 'unit', i.unit, 'quantity', l.quantity) order by i.name)
            from stock_transfer_items l join items i on i.id = l.item_id where l.transfer_id = t.id) as lines
        from stock_transfers t
        join branches f on f.id = t.from_branch_id join branches o on o.id = t.to_branch_id
        left join auth.users u on u.id = t.created_by
        order by t.moved_at desc limit 100`,
    ),
  );
}

export function cancelTransfer(context: Context, transferId: string, reason: string | null) {
  allowWrite(context, "stock.transfer", "transfers");
  return inBusiness(context, async (tx) => {
    const { rowCount } = await tx
      .update(stockTransfers)
      .set({ cancelledAt: new Date(), cancelledBy: context.user.id, cancelReason: reason })
      .where(and(eq(stockTransfers.id, transferId), isNull(stockTransfers.cancelledAt)));
    if (!rowCount) throw new AppError("already_cancelled", 409);
    await record(tx, context, "transfer.cancelled", transferId);
  });
}
