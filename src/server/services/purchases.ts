import "server-only";
import { eq, sql } from "drizzle-orm";
import { uuidv7 } from "uuidv7";
import { z } from "zod";
import { addDays, startOf, today } from "@/shared/dates";
import { purchaseTotals, refundShare } from "@/shared/money";
import { allowRead, allowWrite, inBusiness, type Context } from "../auth/context";
import { parties, payments, purchaseItems, purchaseReturnItems, purchaseReturns, purchases } from "../db/schema";
import { nextSerial, rowsOf, type BusinessDb } from "../db/with-business";
import { AppError } from "../errors";
import { record } from "./audit";
import { day, discount, id, note, paisa, pastMoment, quantity, type Period } from "./inputs";
import { findLines, lineInput } from "./lines";
import { addPayments, cancelPaymentsOf, paymentPart, splitPayments } from "./payments";
import { openShiftId } from "./register";

export const purchaseInput = z.object({
  id: id,
  partyId: id.nullable(),
  supplierBill: z.string().trim().max(60).nullable(),
  lines: z.array(lineInput).min(1).max(500),
  discount: discount.nullable().default(null),
  charges: paisa.default(0),
  payments: z.array(paymentPart).max(4).default([]),
  dueOn: day.nullable().default(null),
  note: note.nullable().default(null),
  purchasedAt: pastMoment.optional(),
  replacesId: id.nullable().default(null),
});

/** Saves a supplier's bill. Stock, cost and khata all follow from it. */
export function makePurchase(context: Context, input: z.infer<typeof purchaseInput>) {
  allowWrite(context, "purchases.manage");
  return inBusiness(context, async (tx) => {
    const saved = await tx.query.purchases.findFirst({ where: eq(purchases.id, input.id) });
    if (saved) return { id: saved.id };

    const party = input.partyId ? await tx.query.parties.findFirst({ where: eq(parties.id, input.partyId) }) : null;
    if (party === undefined) throw new AppError("not_found", 404);
    if (input.replacesId) await markCancelled(tx, context, input.replacesId, "Corrected");

    const lines = await findLines(tx, input.lines);
    const bill = purchaseTotals({ lines: input.lines, discount: input.discount ?? undefined, charges: input.charges });

    const paid = await splitPayments(tx, input.payments);
    const total = paid.cash + paid.other;
    if (total > bill.grandTotal) throw new AppError("payment_too_much");
    if (total < bill.grandTotal && !party) throw new AppError("supplier_needed");

    const businessId = context.business.id;
    const purchasedAt = input.purchasedAt ?? new Date();
    const shiftId = await openShiftId(tx, context);
    const serial = await nextSerial(tx, "purchases");
    const owes = total < bill.grandTotal;
    await tx.insert(purchases).values({
      id: input.id,
      businessId,
      branchId: context.branch.id,
      partyId: party?.id,
      serial,
      supplierBill: input.supplierBill,
      purchasedAt,
      subtotal: bill.subtotal,
      discount: bill.discount,
      charges: bill.charges,
      grandTotal: bill.grandTotal,
      dueOn: owes ? (input.dueOn ?? (party?.creditDays ? addDays(today(), party.creditDays) : null)) : null,
      note: input.note,
      replacesId: input.replacesId,
      createdBy: context.user.id,
    });
    await tx.insert(purchaseItems).values(
      lines.map(({ line, baseQuantity }, position) => ({
        id: uuidv7(),
        businessId,
        purchaseId: input.id,
        position,
        itemId: line.itemId,
        packId: line.packId,
        quantity: line.quantity,
        baseQuantity,
        unitCost: line.unitPrice,
        total: bill.lines[position]!.total,
      })),
    );
    await addPayments(tx, context, {
      parts: paid.parts,
      direction: "out",
      kind: "purchase",
      paidAt: purchasedAt,
      shiftId,
      links: { purchaseId: input.id, partyId: party?.id },
    });
    await record(tx, context, "purchase.made", input.id, { supplier: party?.name, total: bill.grandTotal / 100 });
    return { id: input.id, serial };
  });
}

async function markCancelled(tx: BusinessDb, context: Context, purchaseId: string, reason: string | null) {
  const [row] = await rowsOf<{ cancelled: boolean; returned: boolean; closed: boolean }>(
    tx,
    sql`
      select p.cancelled_at is not null as cancelled,
        exists (select 1 from purchase_returns r where r.purchase_id = p.id and r.cancelled_at is null) as returned,
        exists (select 1 from payments y join register_shifts s on s.id = y.shift_id
          where y.purchase_id = p.id and s.closed_at is not null) as closed
      from purchases p where p.id = ${purchaseId}`,
  );
  if (!row) throw new AppError("not_found", 404);
  if (row.cancelled) throw new AppError("already_cancelled", 409);
  if (row.returned) throw new AppError("has_returns", 409);
  if (row.closed) throw new AppError("drawer_closed", 409);
  await tx
    .update(purchases)
    .set({ cancelledAt: new Date(), cancelledBy: context.user.id, cancelReason: reason })
    .where(eq(purchases.id, purchaseId));
  await cancelPaymentsOf(tx, context, eq(payments.purchaseId, purchaseId));
}

export function cancelPurchase(context: Context, purchaseId: string, reason: string | null) {
  allowWrite(context, "purchases.manage");
  return inBusiness(context, async (tx) => {
    await markCancelled(tx, context, purchaseId, reason);
    await record(tx, context, "purchase.cancelled", purchaseId, { reason });
  });
}

export const purchaseReturnInput = z.object({
  id: id,
  purchaseId: id,
  lines: z.array(z.object({ purchaseItemId: id, quantity })).min(1).max(300),
  /** Money the supplier gave back now. The rest lowers what the shop owes. */
  refunds: z.array(paymentPart).max(3).default([]),
  reason: note.nullable().default(null),
});

/** Sends items back to the supplier at the price they were bought for. */
export function returnPurchase(context: Context, input: z.infer<typeof purchaseReturnInput>) {
  allowWrite(context, "purchases.manage");
  return inBusiness(context, async (tx) => {
    if (await tx.$count(purchaseReturns, eq(purchaseReturns.id, input.id))) return { id: input.id };
    const purchase = await tx.query.purchases.findFirst({ where: eq(purchases.id, input.purchaseId) });
    if (!purchase || purchase.cancelledAt) throw new AppError("not_found", 404);

    const bought = await rowsOf<{ id: string; quantity: number; baseQuantity: number; unitCost: number; returned: number }>(
      tx,
      sql`select l.id, l.quantity, l.base_quantity as "baseQuantity", l.unit_cost as "unitCost", coalesce(r.quantity, 0) as returned
          from purchase_items l left join purchase_item_returns r on r.purchase_item_id = l.id
          where l.purchase_id = ${input.purchaseId} order by l.position`,
    );
    // What the supplier charged for each line after the discount. Freight is not given back.
    const charged = purchaseTotals({
      lines: bought.map((line) => ({ unitPrice: line.unitCost, quantity: line.quantity })),
      discount: { kind: "amount", amount: purchase.discount },
    });
    const lines = input.lines.map((line) => {
      const index = bought.findIndex((one) => one.id === line.purchaseItemId);
      const from = bought[index];
      if (!from) throw new AppError("not_found", 404);
      if (from.returned + line.quantity > from.quantity) throw new AppError("too_much_returned", 409);
      const share = (amount: number) => refundShare(amount, from.quantity, from.returned, line.quantity);
      return { ...line, baseQuantity: share(from.baseQuantity), total: share(charged.lines[index]!.total) };
    });
    const total = lines.reduce((sum, line) => sum + line.total, 0);

    const refund = await splitPayments(tx, input.refunds);
    const refunded = refund.cash + refund.other;
    if (refunded > total || (!purchase.partyId && refunded !== total)) throw new AppError("refund_mismatch", 409);

    const businessId = context.business.id;
    const now = new Date();
    await tx.insert(purchaseReturns).values({
      id: input.id,
      businessId,
      purchaseId: input.purchaseId,
      branchId: purchase.branchId,
      serial: await nextSerial(tx, "purchase_returns"),
      returnedAt: now,
      total,
      reason: input.reason,
      createdBy: context.user.id,
    });
    await tx.insert(purchaseReturnItems).values(lines.map((line) => ({ ...line, id: uuidv7(), businessId, returnId: input.id })));
    await addPayments(tx, context, {
      parts: refund.parts,
      direction: "in",
      kind: "purchase_return",
      paidAt: now,
      shiftId: await openShiftId(tx, context),
      links: { purchaseReturnId: input.id, partyId: purchase.partyId },
    });
    await record(tx, context, "purchase.returned", input.id, { total: total / 100, reason: input.reason });
    return { id: input.id, total };
  });
}

export type PurchaseRow = {
  id: string;
  serial: number;
  at: string;
  supplier: string | null;
  supplierBill: string | null;
  grandTotal: number;
  paid: number;
  dueOn: string | null;
  cancelledAt: string | null;
};

export function listPurchases(context: Context, { from, to }: Period): Promise<PurchaseRow[]> {
  allowRead(context, "purchases.manage");
  return inBusiness(context, (tx) =>
    rowsOf<PurchaseRow>(
      tx,
      sql`
        select p.id, p.serial, p.purchased_at as at, s.name as supplier, p.supplier_bill as "supplierBill",
          p.grand_total as "grandTotal", p.due_on as "dueOn", p.cancelled_at as "cancelledAt",
          coalesce((select sum(amount) from payments y where y.purchase_id = p.id and y.cancelled_at is null), 0)::bigint as paid
        from purchases p left join parties s on s.id = p.party_id
        where p.branch_id = ${context.branch.id} and p.purchased_at >= ${startOf(from)} and p.purchased_at < ${startOf(addDays(to, 1))}
        order by p.purchased_at desc limit 500`,
    ),
  );
}

export type PurchaseDetail = Omit<PurchaseRow, "supplier"> & {
  branch: string;
  person: string | null;
  party: { id: string; name: string; phone: string | null } | null;
  subtotal: number;
  discount: number;
  charges: number;
  note: string | null;
  cancelReason: string | null;
  replacedById: string | null;
  lines: { id: string; itemId: string; packId: string | null; name: string; pack: string | null; unit: string; quantity: number; unitCost: number; total: number; returned: number }[];
  payments: { method: string; amount: number }[];
  returns: { id: string; serial: number; at: string; total: number; reason: string | null; cancelledAt: string | null }[];
};

export function getPurchase(context: Context, purchaseId: string): Promise<PurchaseDetail> {
  allowRead(context, "purchases.manage");
  return inBusiness(context, async (tx) => {
    const [row] = await rowsOf<PurchaseDetail>(
      tx,
      sql`
        select p.id, p.serial, p.purchased_at as at, p.supplier_bill as "supplierBill", p.subtotal, p.discount, p.charges,
          p.grand_total as "grandTotal", p.due_on as "dueOn", p.note, p.cancelled_at as "cancelledAt",
          p.cancel_reason as "cancelReason", b.name as branch, u.name as person,
          (select id from purchases n where n.replaces_id = p.id limit 1) as "replacedById",
          case when s.id is not null then json_build_object('id', s.id, 'name', s.name, 'phone', s.phone) end as party,
          coalesce((select sum(amount) from payments y where y.purchase_id = p.id and y.cancelled_at is null), 0)::bigint as paid,
          (select json_agg(json_build_object('id', l.id, 'itemId', l.item_id, 'packId', l.pack_id, 'name', i.name, 'pack', q.name,
              'unit', i.unit, 'quantity', l.quantity, 'unitCost', l.unit_cost, 'total', l.total, 'returned', coalesce(r.quantity, 0)) order by l.position)
            from purchase_items l join items i on i.id = l.item_id left join item_packs q on q.id = l.pack_id
            left join purchase_item_returns r on r.purchase_item_id = l.id where l.purchase_id = p.id) as lines,
          (select coalesce(json_agg(json_build_object('method', m.name, 'amount', y.amount)), '[]')
            from payments y join payment_methods m on m.id = y.method_id where y.purchase_id = p.id) as payments,
          (select coalesce(json_agg(json_build_object('id', t.id, 'serial', t.serial, 'at', t.returned_at, 'total', t.total,
              'reason', t.reason, 'cancelledAt', t.cancelled_at) order by t.returned_at), '[]')
            from purchase_returns t where t.purchase_id = p.id) as returns
        from purchases p join branches b on b.id = p.branch_id
        left join parties s on s.id = p.party_id left join auth.users u on u.id = p.created_by
        where p.id = ${purchaseId}`,
    );
    if (!row) throw new AppError("not_found", 404);
    return row;
  });
}
