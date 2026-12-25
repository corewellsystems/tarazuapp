import "server-only";
import { and, eq, sql, type SQL } from "drizzle-orm";
import { uuidv7 } from "uuidv7";
import { z } from "zod";
import { planHas, type Plan } from "@/shared/plans";
import type { Unit } from "@/shared/units";
import { allowRead, allowSetup, allowWrite, inBusiness, type Context } from "../auth/context";
import { db } from "../db/client";
import { items, onlineOrderItems, onlineOrders, parties, storeCustomers, stores } from "../db/schema";
import { nextSerial, rowsOf, withBusiness, type BusinessDb } from "../db/with-business";
import { AppError } from "../errors";
import { record } from "./audit";
import { address, id, name, note, paisa, phone, quantity } from "./inputs";
import { paymentPart } from "./payments";
import { saveSale } from "./sales";

// --------------------------------------------------------------- The shop's side

export const storeColours = ["#14683c", "#1d4e89", "#b3261e", "#8a3b12", "#5b3a8c", "#161b1a"] as const;

export const storeInput = z.object({
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$/),
  name: name,
  tagline: z.string().trim().max(120).nullable(),
  about: z.string().trim().max(1500).nullable(),
  logoKey: z.string().max(200).nullable(),
  bannerKey: z.string().max(200).nullable(),
  colour: z.enum(storeColours),
  whatsapp: phone,
  deliveryFee: paisa.nullable().transform((value) => value ?? 0),
  freeDeliveryFrom: paisa.nullable(),
  minimumOrder: paisa.nullable().transform((value) => value ?? 0),
  isOpen: z.boolean(),
});

export function getStore(context: Context) {
  allowRead(context, "store.manage", "store");
  return inBusiness(context, async (tx) => (await tx.query.stores.findFirst()) ?? null);
}

export function saveStore(context: Context, input: z.infer<typeof storeInput>) {
  allowSetup(context, "store.manage", "store");
  for (const key of [input.logoKey, input.bannerKey]) {
    if (key && !key.startsWith(`${context.business.id}/`)) throw new AppError("not_found", 404);
  }
  return inBusiness(context, async (tx) => {
    const saved = await tx.query.stores.findFirst();
    if (saved) await tx.update(stores).set(input).where(eq(stores.id, saved.id));
    else await tx.insert(stores).values({ ...input, id: uuidv7(), businessId: context.business.id, branchId: context.branch.id });
    await record(tx, context, "store.changed");
  });
}

export const onlineItemInput = z.object({ showOnline: z.boolean(), onlineText: z.string().trim().max(1500).nullable() });

export function setOnlineItem(context: Context, itemId: string, input: z.infer<typeof onlineItemInput>) {
  allowSetup(context, "store.manage", "store");
  return inBusiness(context, async (tx) => {
    const { rowCount } = await tx.update(items).set(input).where(eq(items.id, itemId));
    if (!rowCount) throw new AppError("not_found", 404);
  });
}

export type OnlineItemRow = { id: string; name: string; salePrice: number; imageKey: string | null; showOnline: boolean; onlineText: string | null };

export function listOnlineItems(context: Context): Promise<OnlineItemRow[]> {
  allowRead(context, "store.manage", "store");
  return inBusiness(context, (tx) =>
    rowsOf<OnlineItemRow>(
      tx,
      sql`select id, name, sale_price as "salePrice", image_key as "imageKey", show_online as "showOnline", online_text as "onlineText"
          from items where active order by show_online desc, name limit 2000`,
    ),
  );
}

export type OrderStatus = "new" | "confirmed" | "sent" | "delivered" | "cancelled";
export type OrderRow = {
  id: string;
  serial: number;
  at: string;
  status: OrderStatus;
  customerName: string;
  phone: string;
  city: string;
  address: string;
  note: string | null;
  deliveryFee: number;
  itemsTotal: number;
  cancelReason: string | null;
  saleId: string | null;
  lines: { name: string; nameUr: string | null; unit: string; quantity: number; unitPrice: number; taxRate: number }[];
};

const statusOf = sql`case when o.cancelled_at is not null then 'cancelled' when o.delivered_at is not null then 'delivered'
  when o.sent_at is not null then 'sent' when o.confirmed_at is not null then 'confirmed' else 'new' end`;

/** Orders nobody has looked at yet, for the number in the menu. */
export async function countNewOrders(context: Context): Promise<number> {
  allowRead(context, "store.manage", "store");
  return inBusiness(context, async (tx) => {
    const [row] = await rowsOf<{ count: number }>(tx, sql`select count(*)::int as count from online_orders where confirmed_at is null and sent_at is null and cancelled_at is null`);
    return row!.count;
  });
}

export function listOrders(context: Context): Promise<OrderRow[]> {
  allowRead(context, "store.manage", "store");
  return inBusiness(context, (tx) =>
    rowsOf<OrderRow>(
      tx,
      sql`
        select o.id, o.serial, o.created_at as at, o.customer_name as "customerName", o.phone, o.city, o.address, o.note, o.delivery_fee as "deliveryFee",
          o.cancel_reason as "cancelReason", o.sale_id as "saleId",
          ${statusOf} as status,
          (select sum(round(l.unit_price::numeric * l.quantity / 1000))::bigint from online_order_items l where l.order_id = o.id) as "itemsTotal",
          (select json_agg(json_build_object('name', i.name, 'nameUr', i.name_ur, 'unit', i.unit, 'quantity', l.quantity, 'unitPrice', l.unit_price, 'taxRate', i.tax_rate) order by l.position)
            from online_order_items l join items i on i.id = l.item_id where l.order_id = o.id) as lines
        from online_orders o
        order by o.delivered_at is not null or o.cancelled_at is not null, o.created_at desc limit 200`,
    ),
  );
}

export const orderStep = z.discriminatedUnion("to", [
  z.object({ to: z.literal("confirmed") }),
  z.object({ to: z.literal("sent") }),
  z.object({ to: z.literal("cancelled"), reason: note.nullable().default(null) }),
  /** Delivered makes the bill. The money is what the rider brought back. */
  z.object({ to: z.literal("delivered"), payments: z.array(paymentPart).max(3).default([]) }),
]);

export function moveOrder(context: Context, orderId: string, step: z.infer<typeof orderStep>) {
  allowWrite(context, "store.manage", "store");
  return inBusiness(context, async (tx) => {
    const [order] = await tx.select().from(onlineOrders).where(eq(onlineOrders.id, orderId)).for("no key update");
    if (!order) throw new AppError("not_found", 404);
    if (order.cancelledAt || order.deliveredAt) throw new AppError("order_finished", 409);

    const now = new Date();
    const change = {
      confirmed: { confirmedAt: now },
      sent: { confirmedAt: order.confirmedAt ?? now, sentAt: now },
      cancelled: { cancelledAt: now, cancelReason: step.to === "cancelled" ? step.reason : null },
      delivered: { confirmedAt: order.confirmedAt ?? now, sentAt: order.sentAt ?? now, deliveredAt: now },
    }[step.to];
    const saleId = step.to === "delivered" ? await billFor(tx, context, order, step.payments) : undefined;
    await tx
      .update(onlineOrders)
      .set({ ...change, ...(saleId ? { saleId } : {}) })
      .where(eq(onlineOrders.id, orderId));
    await record(tx, context, "order.changed", orderId, { order: order.serial, status: step.to });
    return { saleId };
  });
}

/** An ordinary bill at the prices the customer saw, so stock and khata follow. */
async function billFor(tx: BusinessDb, context: Context, order: typeof onlineOrders.$inferSelect, paid: z.infer<typeof paymentPart>[]) {
  const lines = await tx.select().from(onlineOrderItems).where(eq(onlineOrderItems.orderId, order.id)).orderBy(onlineOrderItems.position);
  let customer = await tx.query.parties.findFirst({ where: eq(parties.phone, order.phone) });
  if (!customer) {
    [customer] = await tx
      .insert(parties)
      .values({
        id: uuidv7(),
        businessId: context.business.id,
        name: order.customerName,
        phone: order.phone,
        address: `${order.address}, ${order.city}`,
        isCustomer: true,
        isSupplier: false,
      })
      .returning();
  }
  const saleId = uuidv7();
  await saveSale(tx, context, {
    id: saleId,
    lines: lines.map((line) => ({ itemId: line.itemId, packId: null, quantity: line.quantity, unitPrice: line.unitPrice, discount: null })),
    discount: null,
    charges: order.deliveryFee,
    partyId: customer!.id,
    payments: paid,
    dueOn: null,
    note: `Online order ${order.serial}`,
    replacesId: null,
    offlineCode: null,
    overLimit: true,
  }, { pricesAgreed: true });
  return saleId;
}

// ------------------------------------------------------------ The public store

export type PublicItem = {
  id: string;
  name: string;
  nameUr: string | null;
  category: string | null;
  unit: Unit;
  price: number;
  taxRate: number;
  text: string | null;
  hasPicture: boolean;
  /** How many can be ordered. Null when stock is not counted. */
  available: number | null;
};

export type PublicStore = Pick<
  typeof stores.$inferSelect,
  "slug" | "name" | "tagline" | "about" | "colour" | "whatsapp" | "deliveryFee" | "freeDeliveryFrom" | "minimumOrder"
> & { hasLogo: boolean; hasBanner: boolean; /** A sample shop, which search engines must not show. */ isDemo: boolean; /** Bills are rounded to this. */ roundTo: number; items: PublicItem[] };

/** Which business a store address belongs to. Null when it is closed, or its plan has no store. */
export async function findStore(slug: string): Promise<string | null> {
  if (!/^[a-z0-9-]{3,40}$/.test(slug)) return null;
  const result = await db.execute(sql`select find_store(${slug}) as store`);
  const store = result.rows[0]?.store as { businessId: string; plan: Plan | null } | null;
  return store?.plan && planHas(store.plan, "store") ? store.businessId : null;
}

/** Only what a visitor may know: no cost, no exact stock of large amounts, no other items. */
const publicItems = (tx: BusinessDb, branchId: string) =>
  rowsOf<PublicItem>(
    tx,
    sql`
      select i.id, i.name, i.name_ur as "nameUr", c.name as category, i.unit, i.sale_price as price, i.tax_rate as "taxRate", i.online_text as text, i.image_key is not null as "hasPicture",
        case when i.tracks_stock then least(greatest(coalesce(s.quantity, 0), 0), 50000) end as available
      from items i left join categories c on c.id = i.category_id left join stock_on_hand s on s.item_id = i.id and s.branch_id = ${branchId}
      where i.active and i.show_online order by c.name nulls last, i.name`,
  );

export async function openStore(slug: string): Promise<PublicStore | null> {
  const businessId = await findStore(slug);
  if (!businessId) return null;
  return withBusiness(businessId, async (tx) => {
    const store = await tx.query.stores.findFirst();
    if (!store) return null;
    const business = (await tx.query.businesses.findFirst())!;
    return {
      slug: store.slug,
      name: store.name,
      tagline: store.tagline,
      about: store.about,
      colour: store.colour,
      whatsapp: store.whatsapp,
      deliveryFee: store.deliveryFee,
      freeDeliveryFrom: store.freeDeliveryFrom,
      minimumOrder: store.minimumOrder,
      roundTo: business.roundTo,
      isDemo: business.isDemo,
      hasLogo: store.logoKey !== null,
      hasBanner: store.bannerKey !== null,
      items: await publicItems(tx, store.branchId),
    };
  });
}

/** The saved picture behind "logo", "banner" or an item. A visitor can open no other picture of the shop. */
export async function storePictureKey(slug: string, which: string): Promise<string | null> {
  const businessId = await findStore(slug);
  if (!businessId) return null;
  return withBusiness(businessId, async (tx) => {
    const store = await tx.query.stores.findFirst();
    if (which === "logo") return store?.logoKey ?? null;
    if (which === "banner") return store?.bannerKey ?? null;
    if (!id.safeParse(which).success) return null;
    const item = await tx.query.items.findFirst({ where: and(eq(items.id, which), eq(items.showOnline, true), eq(items.active, true)) });
    return item?.imageKey ?? null;
  });
}

export const orderInput = z.object({
  id: id,
  customerName: name,
  phone: phone,
  city: name,
  address: address.min(5),
  note: note.nullable(),
  lines: z.array(z.object({ itemId: id, quantity })).min(1).max(60),
  botToken: z.string().max(4000),
  /** A box people cannot see. Only a program fills it in. */
  website: z.string().max(200).default(""),
});

export async function placeOrder(slug: string, ip: string, input: z.infer<typeof orderInput>, customerId: string | null = null) {
  const businessId = await findStore(slug);
  if (!businessId) throw new AppError("not_found", 404);
  if (input.website) throw new AppError("bot_check", 400);
  await limitTries(ip, 8);
  await checkPerson(input.botToken, ip);

  return withBusiness(businessId, async (tx) => {
    const saved = await tx.query.onlineOrders.findFirst({ where: eq(onlineOrders.id, input.id) });
    if (saved) return { serial: saved.serial };
    const store = (await tx.query.stores.findFirst())!;
    const shelf = await publicItems(tx, store.branchId);

    // The prices are ours, never the ones the browser sends.
    const lines = input.lines.map((line) => {
      const item = shelf.find((one) => one.id === line.itemId);
      if (!item) throw new AppError("not_found", 404);
      if (line.quantity % 1000 !== 0) throw new AppError("invalid", 422);
      if (item.available !== null && line.quantity > item.available) throw new AppError("not_enough_stock", 409, { item: item.name });
      return { itemId: item.id, quantity: line.quantity, unitPrice: item.price };
    });
    const total = lines.reduce((sum, line) => sum + (line.unitPrice * line.quantity) / 1000, 0);
    if (total < store.minimumOrder) throw new AppError("order_too_small", 400);
    const isFree = store.freeDeliveryFrom !== null && total >= store.freeDeliveryFrom;

    const serial = await nextSerial(tx, "online_orders");
    await tx.insert(onlineOrders).values({
      id: input.id,
      businessId,
      serial,
      customerId,
      customerName: input.customerName,
      phone: input.phone,
      city: input.city,
      address: input.address,
      note: input.note,
      deliveryFee: isFree ? 0 : store.deliveryFee,
    });
    await tx.insert(onlineOrderItems).values(lines.map((line, position) => ({ ...line, id: uuidv7(), businessId, orderId: input.id, position })));
    if (customerId) await tx.update(storeCustomers).set({ city: input.city, address: input.address }).where(eq(storeCustomers.id, customerId));
    return { serial };
  });
}

/** At most this many tries in ten minutes. The database clears old counts that start with "order:". */
export async function limitTries(who: string, most: number): Promise<void> {
  const tries = await db.execute(sql`select allow_try(${`order:${who}`}, ${most}, 600) as ok`);
  if (!tries.rows[0]?.ok) throw new AppError("too_many", 429);
}

export type PublicOrder = {
  id: string;
  serial: number;
  status: OrderStatus;
  placedAt: string;
  confirmedAt: string | null;
  sentAt: string | null;
  deliveredAt: string | null;
  deliveryFee: number;
  lines: { itemId: string; name: string; nameUr: string | null; unit: Unit; quantity: number; unitPrice: number; taxRate: number }[];
};

/** What a customer may see of an order. No name, mobile or address, because an order's link can be passed on. */
async function publicOrders(slug: string, which: SQL): Promise<PublicOrder[]> {
  const businessId = await findStore(slug);
  if (!businessId) return [];
  return withBusiness(businessId, (tx) =>
    rowsOf<PublicOrder>(
      tx,
      sql`
        select o.id, o.serial, o.created_at as "placedAt", o.confirmed_at as "confirmedAt", o.sent_at as "sentAt", o.delivered_at as "deliveredAt", o.delivery_fee as "deliveryFee",
          ${statusOf} as status,
          (select json_agg(json_build_object('itemId', i.id, 'name', i.name, 'nameUr', i.name_ur, 'unit', i.unit, 'quantity', l.quantity, 'unitPrice', l.unit_price, 'taxRate', i.tax_rate) order by l.position)
            from online_order_items l join items i on i.id = l.item_id where l.order_id = o.id) as lines
        from online_orders o where ${which} order by o.created_at desc limit 50`,
    ),
  );
}

export const customerOrders = (slug: string, customerId: string) => publicOrders(slug, sql`o.customer_id = ${customerId}`);

/** One order by its long ID, which works like a private link and cannot be guessed. */
export async function orderByLink(slug: string, orderId: string): Promise<PublicOrder | null> {
  if (!id.safeParse(orderId).success) return null;
  return (await publicOrders(slug, sql`o.id = ${orderId}`))[0] ?? null;
}

/** Asks Cloudflare whether a person sent this. */
export async function checkPerson(token: string, ip: string): Promise<void> {
  const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ secret: process.env.TURNSTILE_SECRET_KEY, response: token, remoteip: ip }),
  });
  const result = (await response.json().catch(() => null)) as { success?: boolean } | null;
  if (!result?.success) throw new AppError("bot_check", 400);
}
