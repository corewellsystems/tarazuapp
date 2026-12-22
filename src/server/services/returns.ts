import "server-only";
import { eq, sql } from "drizzle-orm";
import { uuidv7 } from "uuidv7";
import { z } from "zod";
import { refundShare, roundMoney } from "@/shared/money";
import { allowWrite, inBusiness, type Context } from "../auth/context";
import { payments, saleReturnItems, saleReturns } from "../db/schema";
import { nextSerial, rowsOf } from "../db/with-business";
import { AppError } from "../errors";
import { record } from "./audit";
import { id, note, quantity } from "./inputs";
import { addPayments, cancelPaymentsOf, paymentPart, splitPayments } from "./payments";
import { openShiftId } from "./register";

export const returnInput = z.object({
  id: id,
  saleId: id,
  lines: z.array(z.object({ saleItemId: id, quantity, backInStock: z.boolean() })).min(1).max(300),
  /** Money handed back now. For a khata customer the rest lowers their balance. */
  refunds: z.array(paymentPart).max(3).default([]),
  reason: note.nullable().default(null),
});

type SoldLine = {
  id: string;
  quantity: number;
  baseQuantity: number;
  tax: number;
  total: number;
  returned: number;
};

/** Takes items back against the bill they were sold on. */
export function returnSale(context: Context, input: z.infer<typeof returnInput>) {
  allowWrite(context, "sales.return");
  return inBusiness(context, async (tx) => {
    if (await tx.$count(saleReturns, eq(saleReturns.id, input.id))) return { id: input.id };

    // Locks the bill, so two people cannot return the same items at once.
    const [sale] = await rowsOf<{ partyId: string | null; roundOff: number; cancelled: boolean }>(
      tx,
      sql`select party_id as "partyId", round_off as "roundOff", cancelled_at is not null as cancelled
          from sales where id = ${input.saleId} for no key update`,
    );
    if (!sale || sale.cancelled) throw new AppError("not_found", 404);

    const sold = await rowsOf<SoldLine>(
      tx,
      sql`select l.id, l.quantity, l.base_quantity as "baseQuantity", l.tax, l.total, coalesce(r.quantity, 0) as returned
          from sale_items l left join sale_item_returns r on r.sale_item_id = l.id where l.sale_id = ${input.saleId}`,
    );
    const lines = input.lines.map((line) => {
      const from = sold.find((one) => one.id === line.saleItemId);
      if (!from) throw new AppError("not_found", 404);
      if (from.returned + line.quantity > from.quantity) throw new AppError("too_much_returned", 409);
      const share = (amount: number) => refundShare(amount, from.quantity, from.returned, line.quantity);
      return { ...line, tax: share(from.tax), total: share(from.total), baseQuantity: share(from.baseQuantity) };
    });

    // When everything comes back, the bill's rounding comes back too.
    const isEverything = sold.every((one) => {
      const now = input.lines.find((line) => line.saleItemId === one.id)?.quantity ?? 0;
      return one.returned + now === one.quantity;
    });
    const exact = lines.reduce((sum, line) => sum + line.total, 0) + (isEverything ? sale.roundOff : 0);
    const total = roundMoney(Math.max(exact, 0), context.business.roundTo);

    const refund = await splitPayments(tx, input.refunds);
    const refunded = refund.cash + refund.other;
    if (refunded > total || (!sale.partyId && refunded !== total)) throw new AppError("refund_mismatch", 409);

    const businessId = context.business.id;
    const now = new Date();
    const shiftId = await openShiftId(tx, context);
    await tx.insert(saleReturns).values({
      id: input.id,
      businessId,
      saleId: input.saleId,
      branchId: context.branch.id,
      shiftId,
      serial: await nextSerial(tx, "sale_returns"),
      returnedAt: now,
      total,
      reason: input.reason,
      createdBy: context.user.id,
    });
    await tx.insert(saleReturnItems).values(lines.map((line) => ({ ...line, id: uuidv7(), businessId, returnId: input.id })));
    await addPayments(tx, context, {
      parts: refund.parts,
      direction: "out",
      kind: "sale_return",
      paidAt: now,
      shiftId,
      links: { saleReturnId: input.id, partyId: sale.partyId },
    });
    await record(tx, context, "return.made", input.id, { total: total / 100, reason: input.reason });
    return { id: input.id, total };
  });
}

export function cancelReturn(context: Context, returnId: string, reason: string | null) {
  allowWrite(context, "sales.cancel");
  return inBusiness(context, async (tx) => {
    const [row] = await rowsOf<{ cancelled: boolean; closed: boolean }>(
      tx,
      sql`select r.cancelled_at is not null as cancelled,
            exists (select 1 from register_shifts s where s.id = r.shift_id and s.closed_at is not null) as closed
          from sale_returns r where r.id = ${returnId}`,
    );
    if (!row) throw new AppError("not_found", 404);
    if (row.cancelled) throw new AppError("already_cancelled", 409);
    if (row.closed) throw new AppError("drawer_closed", 409);
    await tx
      .update(saleReturns)
      .set({ cancelledAt: new Date(), cancelledBy: context.user.id, cancelReason: reason })
      .where(eq(saleReturns.id, returnId));
    await cancelPaymentsOf(tx, context, eq(payments.saleReturnId, returnId));
    await record(tx, context, "return.cancelled", returnId, { reason });
  });
}
