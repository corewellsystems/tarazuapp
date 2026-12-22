import "server-only";
import { and, eq, isNull, sql } from "drizzle-orm";
import { uuidv7 } from "uuidv7";
import { z } from "zod";
import { allowRead, allowWrite, inBusiness, type Context } from "../auth/context";
import { bookingItems, bookings, loads } from "../db/schema";
import { nextSerial, rowsOf } from "../db/with-business";
import { AppError } from "../errors";
import { record } from "./audit";
import { day, discount, id, note } from "./inputs";
import { findLines, lineInput } from "./lines";
import { paymentPart } from "./payments";
import { saveSale } from "./sales";

/**
 * For distributors. A booker takes orders from shops, a load form puts several
 * orders on one vehicle, and each delivery becomes an ordinary bill.
 */

export const bookingInput = z.object({
  id: id,
  bookerId: id,
  partyId: id,
  deliverOn: day,
  note: note.nullable(),
  lines: z.array(lineInput).min(1).max(200),
});

export function takeBooking(context: Context, input: z.infer<typeof bookingInput>) {
  allowWrite(context, "distribution.manage", "distribution");
  return inBusiness(context, async (tx) => {
    if (await tx.$count(bookings, eq(bookings.id, input.id))) return { id: input.id };
    const lines = await findLines(tx, input.lines);
    const businessId = context.business.id;
    await tx.insert(bookings).values({
      id: input.id,
      businessId,
      branchId: context.branch.id,
      serial: await nextSerial(tx, "bookings"),
      bookerId: input.bookerId,
      partyId: input.partyId,
      deliverOn: input.deliverOn,
      note: input.note,
      createdBy: context.user.id,
    });
    await tx.insert(bookingItems).values(
      lines.map(({ line, baseQuantity }, position) => ({
        id: uuidv7(),
        businessId,
        bookingId: input.id,
        position,
        itemId: line.itemId,
        packId: line.packId,
        quantity: line.quantity,
        baseQuantity,
        unitPrice: line.unitPrice,
      })),
    );
    await record(tx, context, "booking.made", input.id);
    return { id: input.id };
  });
}

/** Not cancelled, no bill yet, and not on a vehicle that is still out. */
const isWaiting = sql`b.cancelled_at is null
  and not exists (select 1 from sales s where s.booking_id = b.id and s.cancelled_at is null)
  and not exists (select 1 from loads l where l.id = b.load_id and l.closed_at is null)`;

export type BookingRow = {
  id: string;
  serial: number;
  party: { id: string; name: string; phone: string | null; address: string | null; area: string | null };
  booker: string;
  deliverOn: string;
  note: string | null;
  loadId: string | null;
  saleId: string | null;
  /** The real bill, once it is delivered. */
  billTotal: number | null;
  cancelledAt: string | null;
  lines: { itemId: string; packId: string | null; name: string; pack: string | null; unit: string; quantity: number; unitPrice: number; taxRate: number }[];
};

const bookingQuery = (where: ReturnType<typeof sql>) => sql`
  select b.id, b.serial, b.deliver_on as "deliverOn", b.note, b.load_id as "loadId", b.cancelled_at as "cancelledAt", e.name as booker,
    json_build_object('id', p.id, 'name', p.name, 'phone', p.phone, 'address', p.address, 'area', p.area) as party,
    (select s.id from sales s where s.booking_id = b.id and s.cancelled_at is null limit 1) as "saleId",
    (select s.grand_total from sales s where s.booking_id = b.id and s.cancelled_at is null limit 1) as "billTotal",
    (select json_agg(json_build_object('itemId', l.item_id, 'packId', l.pack_id, 'name', i.name, 'pack', q.name, 'unit', i.unit,
        'quantity', l.quantity, 'unitPrice', l.unit_price, 'taxRate', i.tax_rate) order by l.position)
      from booking_items l join items i on i.id = l.item_id left join item_packs q on q.id = l.pack_id where l.booking_id = b.id) as lines
  from bookings b join parties p on p.id = b.party_id join employees e on e.id = b.booker_id
  where ${where} order by p.area nulls last, p.name`;

/** Orders waiting to be delivered, in the order a salesman would visit them. */
export function listOpenBookings(context: Context): Promise<BookingRow[]> {
  allowRead(context, "distribution.manage", "distribution");
  return inBusiness(context, (tx) =>
    rowsOf<BookingRow>(
      tx,
      bookingQuery(sql`b.branch_id = ${context.branch.id} and ${isWaiting}`),
    ),
  );
}

export function cancelBooking(context: Context, bookingId: string, reason: string | null) {
  allowWrite(context, "distribution.manage", "distribution");
  return inBusiness(context, async (tx) => {
    const { rowCount } = await tx.execute(sql`
      update bookings b set cancelled_at = now(), cancelled_by = ${context.user.id}, cancel_reason = ${reason}
      where b.id = ${bookingId} and ${isWaiting}`);
    if (!rowCount) throw new AppError("booking_taken", 409);
    await record(tx, context, "booking.cancelled", bookingId, { reason });
  });
}

/** Who can take orders or drive. Salaries are not shown here. */
export function listWorkers(context: Context) {
  allowRead(context, "distribution.manage", "distribution");
  return inBusiness(context, (tx) =>
    rowsOf<{ id: string; name: string }>(tx, sql`select id, name from employees where branch_id = ${context.branch.id} and left_on is null order by name`),
  );
}

export const loadInput = z.object({
  id: id,
  salesmanId: id,
  vehicle: z.string().trim().max(60).nullable(),
  day: day,
  note: note.nullable(),
  bookingIds: z.array(id).min(1).max(200),
});

export function makeLoad(context: Context, input: z.infer<typeof loadInput>) {
  allowWrite(context, "distribution.manage", "distribution");
  return inBusiness(context, async (tx) => {
    if (await tx.$count(loads, eq(loads.id, input.id))) return { id: input.id };
    const { bookingIds, ...values } = input;
    await tx.insert(loads).values({
      ...values,
      businessId: context.business.id,
      branchId: context.branch.id,
      serial: await nextSerial(tx, "loads"),
      createdBy: context.user.id,
    });
    const ids = sql.join(bookingIds.map((bookingId) => sql`${bookingId}`), sql`, `);
    const { rowCount } = await tx.execute(sql`update bookings b set load_id = ${input.id} where b.id in (${ids}) and ${isWaiting}`);
    // Someone else has just put one of them on another vehicle.
    if (rowCount !== new Set(bookingIds).size) throw new AppError("booking_taken", 409);
    await record(tx, context, "load.made", input.id, { orders: bookingIds.length });
    return { id: input.id };
  });
}

export type LoadRow = { id: string; serial: number; day: string; salesman: string; vehicle: string | null; orders: number; delivered: number; closedAt: string | null };

export function listLoads(context: Context): Promise<LoadRow[]> {
  allowRead(context, "distribution.manage", "distribution");
  return inBusiness(context, (tx) =>
    rowsOf<LoadRow>(
      tx,
      sql`
        select l.id, l.serial, l.day, e.name as salesman, l.vehicle, l.closed_at as "closedAt",
          (select count(*)::int from bookings b where b.load_id = l.id) as orders,
          (select count(*)::int from bookings b join sales s on s.booking_id = b.id and s.cancelled_at is null where b.load_id = l.id) as delivered
        from loads l join employees e on e.id = l.salesman_id
        where l.branch_id = ${context.branch.id} order by l.closed_at is not null, l.day desc, l.serial desc limit 100`,
    ),
  );
}

export type LoadDetail = Omit<LoadRow, "orders" | "delivered"> & {
  note: string | null;
  bookings: BookingRow[];
  /** Everything to put on the vehicle, added up across the orders. */
  items: { name: string; unit: string; baseQuantity: number; parts: { pack: string | null; quantity: number }[] }[];
};

export function getLoad(context: Context, loadId: string): Promise<LoadDetail> {
  allowRead(context, "distribution.manage", "distribution");
  return inBusiness(context, async (tx) => {
    const [load] = await rowsOf<Omit<LoadDetail, "bookings" | "items">>(
      tx,
      sql`select l.id, l.serial, l.day, e.name as salesman, l.vehicle, l.note, l.closed_at as "closedAt"
          from loads l join employees e on e.id = l.salesman_id where l.id = ${loadId}`,
    );
    if (!load) throw new AppError("not_found", 404);
    const orders = await rowsOf<BookingRow>(tx, bookingQuery(sql`b.load_id = ${loadId}`));
    const items = await rowsOf<LoadDetail["items"][number]>(
      tx,
      sql`
        select name, unit, sum(base)::bigint as "baseQuantity", json_agg(json_build_object('pack', pack, 'quantity', quantity) order by pack nulls last) as parts
        from (
          select i.id, i.name, i.unit, q.name as pack, sum(l.quantity) as quantity, sum(l.base_quantity) as base
          from booking_items l join bookings b on b.id = l.booking_id join items i on i.id = l.item_id left join item_packs q on q.id = l.pack_id
          where b.load_id = ${loadId} group by i.id, i.business_id, i.name, i.unit, q.name
        ) grouped group by id, name, unit order by name`,
    );
    return { ...load, bookings: orders, items };
  });
}

export const deliveryInput = z.object({
  saleId: id,
  /** What the shop really took. It can be less than the order. */
  lines: z.array(lineInput.extend({ discount: discount.nullable().default(null) })).min(1).max(200),
  discount: discount.nullable().default(null),
  payments: z.array(paymentPart).max(4).default([]),
});

/** Turns a delivered order into a bill. What was not taken was never out of stock. */
export function deliverBooking(context: Context, bookingId: string, input: z.infer<typeof deliveryInput>) {
  allowWrite(context, "distribution.manage", "distribution");
  return inBusiness(context, async (tx) => {
    const [booking] = await rowsOf<{ partyId: string; saleId: string | null; cancelled: boolean }>(
      tx,
      sql`select b.party_id as "partyId", b.cancelled_at is not null as cancelled,
            (select s.id from sales s where s.booking_id = b.id and s.cancelled_at is null limit 1) as "saleId"
          from bookings b where b.id = ${bookingId} for no key update`,
    );
    if (!booking || booking.cancelled) throw new AppError("not_found", 404);
    if (booking.saleId) return { id: booking.saleId };
    return saveSale(
      tx,
      context,
      {
        id: input.saleId,
        lines: input.lines,
        discount: input.discount,
        charges: 0,
        partyId: booking.partyId,
        payments: input.payments,
        dueOn: null,
        note: null,
        replacesId: null,
        offlineCode: null,
        overLimit: true,
      },
      { bookingId, pricesAgreed: true },
    );
  });
}

/** The vehicle is back. Orders that were not delivered wait for the next trip. */
export function closeLoad(context: Context, loadId: string) {
  allowWrite(context, "distribution.manage", "distribution");
  return inBusiness(context, async (tx) => {
    const { rowCount } = await tx
      .update(loads)
      .set({ closedAt: new Date() })
      .where(and(eq(loads.id, loadId), isNull(loads.closedAt)));
    if (!rowCount) throw new AppError("already_cancelled", 409);
    await tx.execute(sql`
      update bookings set load_id = null where load_id = ${loadId}
        and not exists (select 1 from sales s where s.booking_id = bookings.id and s.cancelled_at is null)`);
    await record(tx, context, "load.closed", loadId);
  });
}
