import "server-only";
import { desc, eq, sql } from "drizzle-orm";
import { uuidv7 } from "uuidv7";
import { z } from "zod";
import { addDays, startOf, today } from "@/shared/dates";
import { billTotals, settleBill } from "@/shared/money";
import { allowRead, allowWrite, can, inBusiness, type Context } from "../auth/context";
import { heldSales, listPrices, parties, payments, saleItems, sales } from "../db/schema";
import { nextSerial, rowsOf, type BusinessDb } from "../db/with-business";
import { AppError } from "../errors";
import { record } from "./audit";
import { day, discount, id, note, paisa } from "./inputs";
import { findLines, lineInput } from "./lines";
import { addPayments, cancelPaymentsOf, paymentPart, splitPayments } from "./payments";
import { openShiftId } from "./register";
import { stockOf } from "./stock";

export const saleInput = z.object({
  id: id,
  lines: z.array(lineInput.extend({ discount: discount.nullable().default(null) })).min(1).max(300),
  discount: discount.nullable().default(null),
  charges: paisa.default(0),
  partyId: id.nullable().default(null),
  /** Cash is what was handed over. The server works out the change. */
  payments: z.array(paymentPart).max(6).default([]),
  dueOn: day.nullable().default(null),
  note: note.nullable().default(null),
  /** When it was really sold. A clock that is ahead is put back to now. */
  soldAt: z.iso.datetime({ offset: true }).transform((text) => new Date(text)).optional(),
  replacesId: id.nullable().default(null),
  offlineCode: z.string().max(20).nullable().default(null),
  /** Sells over the udhaar limit. Only for people who manage customers. */
  overLimit: z.boolean().default(false),
});
export type SaleInput = z.infer<typeof saleInput>;

/** Links that only other services set, never a browser. */
type SaleSource = { bookingId?: string; /** The customer was already promised these prices. */ pricesAgreed?: boolean };

/** Saves a bill. Sending the same bill twice saves it once. */
export function makeSale(context: Context, input: SaleInput) {
  allowWrite(context, "sales.create");
  return inBusiness(context, (tx) => saveSale(tx, context, input));
}

export async function saveSale(tx: BusinessDb, context: Context, input: SaleInput, source: SaleSource = {}) {
  const saved = await tx.query.sales.findFirst({ where: eq(sales.id, input.id) });
  if (saved) return { id: saved.id };

  const party = input.partyId ? await tx.query.parties.findFirst({ where: eq(parties.id, input.partyId) }) : null;
  if (party === undefined) throw new AppError("not_found", 404);

  if (input.replacesId) {
    if (!can(context, "sales.cancel")) throw new AppError("not_allowed", 403);
    await markCancelled(tx, context, input.replacesId, "Corrected");
  }

  const lines = await findLines(tx, input.lines);
  if (!context.business.allowNegativeStock) await checkStock(tx, context, lines);
  if (!source.pricesAgreed) await checkPrices(tx, context, input, lines, party?.priceListId ?? null);

  const bill = billTotals({
    lines: lines.map(({ line, item }) => ({
      unitPrice: line.unitPrice,
      quantity: line.quantity,
      discount: line.discount ?? undefined,
      taxRate: item.taxRate,
    })),
    discount: input.discount ?? undefined,
    charges: input.charges,
    roundTo: context.business.roundTo,
  });

  const paid = await splitPayments(tx, input.payments);
  if (paid.other > bill.grandTotal) throw new AppError("payment_too_much");
  const settled = settleBill(bill.grandTotal, paid);
  if (settled.balance > 0) await checkCredit(tx, context, input, party, settled.balance);

  const businessId = context.business.id;
  const now = new Date();
  const soldAt = input.soldAt && input.soldAt < now ? input.soldAt : now;
  const shiftId = await openShiftId(tx, context);
  const serial = await nextSerial(tx, "sales", sql`counter_id = ${context.counter.id}`);
  await tx.insert(sales).values({
    id: input.id,
    businessId,
    branchId: context.branch.id,
    counterId: context.counter.id,
    shiftId,
    serial,
    partyId: party?.id,
    soldAt,
    subtotal: bill.subtotal,
    discount: bill.discount,
    tax: bill.tax,
    charges: bill.charges,
    roundOff: bill.roundOff,
    grandTotal: bill.grandTotal,
    cashGiven: paid.cash,
    dueOn: settled.balance > 0 ? (input.dueOn ?? dueFor(party?.creditDays)) : null,
    note: input.note,
    replacesId: input.replacesId,
    offlineCode: input.offlineCode,
    bookingId: source.bookingId,
    createdBy: context.user.id,
  });
  await tx.insert(saleItems).values(
    lines.map(({ line, item, baseQuantity }, position) => {
      const total = bill.lines[position]!;
      return {
        id: uuidv7(),
        businessId,
        saleId: input.id,
        position,
        itemId: line.itemId,
        packId: line.packId,
        quantity: line.quantity,
        baseQuantity,
        unitPrice: line.unitPrice,
        discount: total.discount,
        billDiscountShare: total.billDiscountShare,
        taxRate: item.taxRate,
        tax: total.tax,
        total: total.total,
      };
    }),
  );
  await addPayments(tx, context, {
    parts: paid.parts,
    change: settled.change,
    direction: "in",
    kind: "sale",
    paidAt: soldAt,
    shiftId,
    links: { saleId: input.id, partyId: party?.id },
  });

  if (input.replacesId) await record(tx, context, "sale.corrected", input.id, { total: bill.grandTotal / 100 });
  else if (bill.discount > 0) await record(tx, context, "sale.discount", input.id, { discount: bill.discount / 100, total: bill.grandTotal / 100 });
  return { id: input.id, serial, ...settled, grandTotal: bill.grandTotal };
}

type FoundLines = Awaited<ReturnType<typeof findLines<SaleInput["lines"][number]>>>;

function dueFor(creditDays: number | null | undefined): string | null {
  return creditDays ? addDays(today(), creditDays) : null;
}

/** For shops that do not sell below zero. The same item can be on two lines. */
async function checkStock(tx: BusinessDb, context: Context, lines: FoundLines) {
  const needed = new Map<string, { name: string; quantity: number }>();
  for (const { item, baseQuantity } of lines) {
    if (!item.tracksStock) continue;
    needed.set(item.id, { name: item.name, quantity: (needed.get(item.id)?.quantity ?? 0) + baseQuantity });
  }
  for (const [itemId, { name, quantity }] of needed) {
    if ((await stockOf(tx, context.branch.id, itemId)) < quantity) {
      throw new AppError("not_enough_stock", 409, { item: name });
    }
  }
}

/**
 * Someone who may not give discounts cannot lower a price either. A bill made
 * without internet is kept, because the goods have left, but the owner sees it.
 */
async function checkPrices(tx: BusinessDb, context: Context, input: SaleInput, lines: FoundLines, listId: string | null) {
  if (can(context, "sales.discount")) return;
  const special = listId ? await tx.select().from(listPrices).where(eq(listPrices.listId, listId)) : [];
  const isLower = lines.some(({ line, item, pack }) => {
    const normal = pack?.salePrice ?? special.find((one) => one.itemId === item.id)?.price ?? item.salePrice;
    return line.unitPrice < normal || line.discount !== null;
  });
  if (!isLower && !input.discount) return;
  if (!input.offlineCode) throw new AppError("discount_not_allowed", 403);
  await record(tx, context, "sale.offline_discount", input.id, { bill: input.offlineCode });
}

async function checkCredit(
  tx: BusinessDb,
  context: Context,
  input: SaleInput,
  party: typeof parties.$inferSelect | null,
  balance: number,
) {
  if (!party) throw new AppError("udhaar_needs_customer");
  if (party.creditLimit === null || (input.overLimit && can(context, "parties.edit")) || input.offlineCode) return;
  const [row] = await rowsOf<{ balance: number }>(tx, sql`select balance from party_balances where party_id = ${party.id}`);
  if ((row?.balance ?? 0) + balance > party.creditLimit) throw new AppError("credit_limit", 409);
}

async function markCancelled(tx: BusinessDb, context: Context, saleId: string, reason: string | null) {
  const [row] = await rowsOf<{ cancelled: boolean; closed: boolean; returned: boolean }>(
    tx,
    sql`
      select s.cancelled_at is not null as cancelled,
        exists (select 1 from register_shifts r where r.id = s.shift_id and r.closed_at is not null) as closed,
        exists (select 1 from sale_returns t where t.sale_id = s.id and t.cancelled_at is null) as returned
      from sales s where s.id = ${saleId}`,
  );
  if (!row) throw new AppError("not_found", 404);
  if (row.cancelled) throw new AppError("already_cancelled", 409);
  if (row.returned) throw new AppError("has_returns", 409);
  // The drawer was counted with this money in it, so it must not change now.
  if (row.closed) throw new AppError("drawer_closed", 409);

  await tx
    .update(sales)
    .set({ cancelledAt: new Date(), cancelledBy: context.user.id, cancelReason: reason })
    .where(eq(sales.id, saleId));
  await cancelPaymentsOf(tx, context, eq(payments.saleId, saleId));
}

export function cancelSale(context: Context, saleId: string, reason: string | null) {
  allowWrite(context, "sales.cancel");
  return inBusiness(context, async (tx) => {
    await markCancelled(tx, context, saleId, reason);
    await record(tx, context, "sale.cancelled", saleId, { reason });
  });
}

// ------------------------------------------------------------------ Seeing bills

export type SaleDetail = {
  id: string;
  number: string;
  offlineCode: string | null;
  soldAt: string;
  branchId: string;
  branch: string;
  branchAddress: string | null;
  branchPhone: string | null;
  person: string | null;
  party: { id: string; name: string; phone: string | null; balance: number } | null;
  subtotal: number;
  discount: number;
  tax: number;
  charges: number;
  roundOff: number;
  grandTotal: number;
  cashGiven: number;
  dueOn: string | null;
  note: string | null;
  cancelledAt: string | null;
  cancelReason: string | null;
  replacesId: string | null;
  replacedById: string | null;
  lines: {
    id: string;
    itemId: string;
    packId: string | null;
    name: string;
    nameUr: string | null;
    pack: string | null;
    unit: string;
    quantity: number;
    unitPrice: number;
    discount: number;
    billDiscountShare: number;
    tax: number;
    total: number;
    returned: number;
  }[];
  payments: { method: string; kind: string; amount: number }[];
  returns: { id: string; serial: number; at: string; total: number; refunded: number; reason: string | null; cancelledAt: string | null }[];
};

export function getSale(context: Context, saleId: string): Promise<SaleDetail> {
  allowRead(context, "sales.view");
  return inBusiness(context, async (tx) => {
    const [row] = await rowsOf<SaleDetail>(
      tx,
      sql`
        select s.id, k.code || '-' || lpad(s.serial::text, 5, '0') as number, s.offline_code as "offlineCode",
          s.sold_at as "soldAt", s.branch_id as "branchId", b.name as branch, b.address as "branchAddress", b.phone as "branchPhone",
          u.name as person, s.subtotal, s.discount, s.tax, s.charges, s.round_off as "roundOff", s.grand_total as "grandTotal",
          s.cash_given as "cashGiven", s.due_on as "dueOn", s.note, s.cancelled_at as "cancelledAt",
          s.cancel_reason as "cancelReason", s.replaces_id as "replacesId",
          (select id from sales n where n.replaces_id = s.id limit 1) as "replacedById",
          case when p.id is not null then json_build_object('id', p.id, 'name', p.name, 'phone', p.phone,
            'balance', coalesce((select balance from party_balances where party_id = p.id), 0)) end as party,
          (select json_agg(json_build_object('id', l.id, 'itemId', l.item_id, 'packId', l.pack_id, 'name', i.name,
              'nameUr', i.name_ur, 'pack', q.name, 'unit', i.unit, 'quantity', l.quantity, 'unitPrice', l.unit_price,
              'discount', l.discount, 'billDiscountShare', l.bill_discount_share, 'tax', l.tax, 'total', l.total,
              'returned', coalesce(r.quantity, 0)) order by l.position)
            from sale_items l join items i on i.id = l.item_id left join item_packs q on q.id = l.pack_id
            left join sale_item_returns r on r.sale_item_id = l.id where l.sale_id = s.id) as lines,
          (select coalesce(json_agg(json_build_object('method', m.name, 'kind', m.kind, 'amount', y.amount) order by y.id), '[]')
            from payments y join payment_methods m on m.id = y.method_id where y.sale_id = s.id and y.kind = 'sale') as payments,
          (select coalesce(json_agg(json_build_object('id', t.id, 'serial', t.serial, 'at', t.returned_at, 'total', t.total,
              'refunded', coalesce((select sum(amount) from payments y where y.sale_return_id = t.id), 0),
              'reason', t.reason, 'cancelledAt', t.cancelled_at) order by t.returned_at), '[]')
            from sale_returns t where t.sale_id = s.id) as returns
        from sales s
        join counters k on k.id = s.counter_id join branches b on b.id = s.branch_id
        left join auth.users u on u.id = s.created_by left join parties p on p.id = s.party_id
        where s.id = ${saleId}`,
    );
    if (!row) throw new AppError("not_found", 404);
    return row;
  });
}

export const saleFilter = z.object({
  from: day.catch(() => today()).default(() => today()),
  to: day.catch(() => today()).default(() => today()),
  search: z.string().trim().max(60).default(""),
});

export type SaleRow = {
  id: string;
  number: string;
  /** On the receipt of a bill made without internet. */
  offlineCode: string | null;
  soldAt: string;
  party: string | null;
  person: string | null;
  grandTotal: number;
  received: number;
  returned: number;
  cancelledAt: string | null;
};

/** Bills in a range of days. A search looks through every day instead. */
export function listSales(context: Context, filter: z.infer<typeof saleFilter>): Promise<SaleRow[]> {
  allowRead(context, "sales.view");
  const like = `%${filter.search}%`;
  return inBusiness(context, (tx) =>
    rowsOf<SaleRow>(
      tx,
      sql`
        select * from (
          select s.id, k.code || '-' || lpad(s.serial::text, 5, '0') as number, s.offline_code as "offlineCode", s.sold_at as "soldAt",
            p.name as party, p.phone, u.name as person, s.grand_total as "grandTotal", s.cancelled_at as "cancelledAt",
            coalesce((select sum(amount) from payments y where y.sale_id = s.id and y.kind = 'sale' and y.cancelled_at is null), 0)::bigint as received,
            coalesce((select sum(total) from sale_returns r where r.sale_id = s.id and r.cancelled_at is null), 0)::bigint as returned
          from sales s join counters k on k.id = s.counter_id
          left join parties p on p.id = s.party_id left join auth.users u on u.id = s.created_by
          where s.branch_id = ${context.branch.id}
            and (${filter.search} <> '' or (s.sold_at >= ${startOf(filter.from)} and s.sold_at < ${startOf(addDays(filter.to, 1))}))
        ) as found
        where ${filter.search} = '' or number ilike ${like} or "offlineCode" ilike ${like} or party ilike ${like} or phone like ${like}
        order by "soldAt" desc limit 500`,
    ),
  );
}

// ------------------------------------------------------------------- Held bills

export const heldInput = z.object({ id: id, label: z.string().trim().min(1).max(80), content: z.json() });

export function holdSale(context: Context, input: z.infer<typeof heldInput>) {
  allowWrite(context, "sales.create");
  return inBusiness(context, async (tx) => {
    await tx
      .insert(heldSales)
      .values({ ...input, businessId: context.business.id, branchId: context.branch.id, createdBy: context.user.id })
      .onConflictDoNothing();
  });
}

export function listHeldSales(context: Context) {
  allowRead(context, "sales.create");
  return inBusiness(context, (tx) =>
    tx
      .select({ id: heldSales.id, label: heldSales.label, content: heldSales.content, at: heldSales.createdAt })
      .from(heldSales)
      .where(eq(heldSales.branchId, context.branch.id))
      .orderBy(desc(heldSales.createdAt))
      .limit(50),
  );
}

/** Taken back to the sale screen, or thrown away. Either way it is no longer held. */
export function dropHeldSale(context: Context, heldId: string) {
  allowWrite(context, "sales.create");
  return inBusiness(context, async (tx) => {
    await tx.delete(heldSales).where(eq(heldSales.id, heldId));
  });
}
