import "server-only";
import { and, eq, inArray, notInArray, sql } from "drizzle-orm";
import { uuidv7 } from "uuidv7";
import { z } from "zod";
import { units, type Unit } from "@/shared/units";
import { allowRead, allowWrite, can, inBusiness, type Context } from "../auth/context";
import { barcodes, brands, categories, itemPacks, items, listPrices, priceLists, stockAdjustments } from "../db/schema";
import { rowsOf, type BusinessDb } from "../db/with-business";
import { AppError } from "../errors";
import { record } from "./audit";
import { id, name, paisa, quantity, rate } from "./inputs";

const code = z.string().trim().min(1).max(60);

export const itemInput = z.object({
  id: id,
  name: name,
  nameUr: name.nullable(),
  category: name.nullable(),
  brand: name.nullable(),
  parentId: id.nullable().default(null),
  variant: name.nullable().default(null),
  unit: z.enum(units),
  salePrice: paisa,
  taxRate: rate.nullable().transform((value) => value ?? 0),
  lowStockAt: z.int().min(0).nullable().transform((value) => value ?? 0),
  tracksStock: z.boolean(),
  imageKey: z.string().max(200).nullable(),
  active: z.boolean().default(true),
  barcodes: z.array(code).max(20),
  packs: z.array(z.object({ id, name, size: quantity, salePrice: paisa, barcode: code.nullable() })).max(10),
  /** Stock already on the shelf when the item is first added. */
  opening: z.object({ quantity, cost: paisa }).nullable().default(null),
});
export type ItemInput = z.infer<typeof itemInput>;

/** One item as the sale screen needs it. Small, because the whole list is kept on the device. */
export type CatalogItem = {
  id: string;
  name: string;
  nameUr: string | null;
  category: string | null;
  unit: Unit;
  salePrice: number;
  taxRate: number;
  imageKey: string | null;
  tracksStock: boolean;
  stock: number;
  barcodes: string[];
  packs: { id: string; name: string; size: number; salePrice: number; barcode: string | null }[];
  /** Special prices, by price list ID. */
  listPrices: Record<string, number>;
};

/** Everything that can be sold in this branch, with its stock right now. */
export function getCatalog(context: Context): Promise<CatalogItem[]> {
  allowRead(context, "items.view");
  return inBusiness(context, (tx) =>
    rowsOf<CatalogItem>(
      tx,
      sql`
        select i.id, i.name, i.name_ur as "nameUr", c.name as category, i.unit, i.sale_price as "salePrice",
          i.tax_rate as "taxRate", i.image_key as "imageKey", i.tracks_stock as "tracksStock",
          coalesce(s.quantity, 0) as stock,
          coalesce(b.codes, '[]') as barcodes, coalesce(p.packs, '[]') as packs, coalesce(l.prices, '{}') as "listPrices"
        from items i
        left join categories c on c.id = i.category_id
        left join stock_on_hand s on s.item_id = i.id and s.branch_id = ${context.branch.id}
        left join (select item_id, json_agg(code) as codes from barcodes where pack_id is null group by item_id) b on b.item_id = i.id
        left join (
          select p.item_id, json_agg(json_build_object(
            'id', p.id, 'name', p.name, 'size', p.size, 'salePrice', p.sale_price, 'barcode', b.code) order by p.size) as packs
          from item_packs p left join barcodes b on b.pack_id = p.id
          where p.active group by p.item_id
        ) p on p.item_id = i.id
        left join (select item_id, json_object_agg(list_id, price) as prices from list_prices group by item_id) l on l.item_id = i.id
        where i.active
        order by i.name`,
    ),
  );
}

export type ItemRow = {
  id: string;
  name: string;
  nameUr: string | null;
  category: string | null;
  unit: Unit;
  salePrice: number;
  imageKey: string | null;
  active: boolean;
  tracksStock: boolean;
  lowStockAt: number;
  stock: number;
  /** Null for people who may not see cost. */
  value: number | null;
  lastCost: number | null;
};

export const itemFilter = z.object({
  search: z.string().trim().max(100).default(""),
  category: z.string().max(120).default(""),
  show: z.enum(["all", "low", "off"]).default("all").catch("all"),
});

export function listItems(context: Context, filter: z.infer<typeof itemFilter>): Promise<ItemRow[]> {
  allowRead(context, "items.view");
  const seesCost = can(context, "cost.view");
  const like = `%${filter.search}%`;
  return inBusiness(context, (tx) =>
    rowsOf<ItemRow>(
      tx,
      sql`
        select i.id, i.name, i.name_ur as "nameUr", c.name as category, i.unit, i.sale_price as "salePrice",
          i.image_key as "imageKey", i.active, i.tracks_stock as "tracksStock", i.low_stock_at as "lowStockAt",
          coalesce(s.quantity, 0) as stock,
          ${seesCost ? sql`coalesce(v.value, 0)` : sql`null`} as value,
          ${seesCost ? sql`k.unit_cost` : sql`null`} as "lastCost"
        from items i
        left join categories c on c.id = i.category_id
        left join stock_on_hand s on s.item_id = i.id and s.branch_id = ${context.branch.id}
        left join stock_values v on v.item_id = i.id
        left join (
          select distinct on (item_id) item_id, round(cost::numeric * 1000 / quantity)::bigint as unit_cost
          from stock_batches order by item_id, moved_at desc
        ) k on k.item_id = i.id
        where i.active = ${filter.show !== "off"}
          and (${filter.search} = '' or i.name ilike ${like} or i.name_ur ilike ${like}
            or exists (select 1 from barcodes b where b.item_id = i.id and b.code ilike ${like}))
          and (${filter.category} = '' or c.name = ${filter.category})
          and (${filter.show !== "low"} or (i.tracks_stock and coalesce(s.quantity, 0) <= i.low_stock_at))
        order by i.name limit 500`,
    ),
  );
}

export function listCategories(context: Context): Promise<string[]> {
  allowRead(context, "items.view");
  return inBusiness(context, async (tx) => {
    const rows = await tx.select({ name: categories.name }).from(categories).orderBy(categories.name);
    return rows.map((row) => row.name);
  });
}

export type Movement = {
  at: string;
  kind: string;
  detail: string | null;
  documentId: string;
  branch: string;
  quantity: number;
  /** Stock across the shown branches after this movement. */
  after: number;
};

export function getItem(context: Context, itemId: string) {
  allowRead(context, "items.view");
  return inBusiness(context, async (tx) => {
    const item = await tx.query.items.findFirst({ where: eq(items.id, itemId) });
    if (!item) throw new AppError("not_found", 404);
    const [more] = await rowsOf<{
      category: string | null;
      brand: string | null;
      barcodes: string[];
      packs: { id: string; name: string; size: number; salePrice: number; barcode: string | null }[];
      stock: { branchId: string; branch: string; quantity: number }[];
      value: number;
    }>(
      tx,
      sql`select
        (select name from categories where id = ${item.categoryId}) as category,
        (select name from brands where id = ${item.brandId}) as brand,
        (select coalesce(json_agg(code), '[]') from barcodes where item_id = ${itemId} and pack_id is null) as barcodes,
        (select coalesce(json_agg(json_build_object('id', p.id, 'name', p.name, 'size', p.size, 'salePrice', p.sale_price,
            'barcode', b.code) order by p.size), '[]')
          from item_packs p left join barcodes b on b.pack_id = p.id where p.item_id = ${itemId} and p.active) as packs,
        (select coalesce(json_agg(json_build_object('branchId', b.id, 'branch', b.name, 'quantity', coalesce(s.quantity, 0)) order by b.created_at), '[]')
          from branches b left join stock_on_hand s on s.branch_id = b.id and s.item_id = ${itemId} where b.active) as stock,
        (select coalesce(sum(value), 0)::bigint from stock_values where item_id = ${itemId}) as value`,
    );
    const movements = await rowsOf<Movement>(
      tx,
      sql`
        select m.moved_at as at, m.kind, m.detail, m.document_id as "documentId", b.name as branch, m.quantity,
          (sum(m.quantity) over (order by m.moved_at, m.document_id, m.quantity rows unbounded preceding))::bigint as after
        from stock_movements m join branches b on b.id = m.branch_id
        where m.item_id = ${itemId}
        order by m.moved_at desc, m.document_id desc, m.quantity desc limit 100`,
    );
    return { ...item, ...more!, value: can(context, "cost.view") ? more!.value : null, movements };
  });
}

/** Finds a category or brand by name, or makes it. People type a name and never manage a list. */
async function findOrAdd(tx: BusinessDb, businessId: string, table: typeof categories | typeof brands, text: string | null) {
  if (!text) return null;
  const [row] = await rowsOf<{ id: string }>(
    tx,
    sql`insert into ${table} (id, business_id, name) values (${uuidv7()}, ${businessId}, ${text})
        on conflict (business_id, name) do update set name = excluded.name returning id`,
  );
  return row!.id;
}

/** Adds an item, or changes it if the ID is already saved. */
export function saveItem(context: Context, input: ItemInput) {
  allowWrite(context, "items.edit");
  return inBusiness(context, async (tx) => {
    const businessId = context.business.id;
    const before = await tx.query.items.findFirst({ where: eq(items.id, input.id) });
    const { category, brand, barcodes: codes, packs, opening, ...fields } = input;
    const values = {
      ...fields,
      categoryId: await findOrAdd(tx, businessId, categories, category),
      brandId: await findOrAdd(tx, businessId, brands, brand),
    };

    if (before) await tx.update(items).set(values).where(eq(items.id, input.id));
    else await tx.insert(items).values({ ...values, businessId });

    // Packs on old bills must stay, so a removed pack is switched off.
    const keep = packs.map((pack) => pack.id);
    await tx
      .update(itemPacks)
      .set({ active: false })
      .where(and(eq(itemPacks.itemId, input.id), keep.length ? notInArray(itemPacks.id, keep) : undefined));
    for (const pack of packs) {
      const row = { name: pack.name, size: pack.size, salePrice: pack.salePrice, active: true };
      await tx
        .insert(itemPacks)
        .values({ ...row, id: pack.id, businessId, itemId: input.id })
        .onConflictDoUpdate({ target: [itemPacks.businessId, itemPacks.id], set: row });
    }

    await tx.delete(barcodes).where(eq(barcodes.itemId, input.id));
    const rows = [
      ...codes.map((one) => ({ code: one, packId: null })),
      ...packs.flatMap((pack) => (pack.barcode ? [{ code: pack.barcode, packId: pack.id }] : [])),
    ];
    if (rows.length) {
      await tx.insert(barcodes).values(rows.map((row) => ({ ...row, id: uuidv7(), businessId, itemId: input.id })));
    }

    if (opening && !before) {
      await tx.insert(stockAdjustments).values({
        id: uuidv7(),
        businessId,
        branchId: context.branch.id,
        itemId: input.id,
        quantity: opening.quantity,
        cost: opening.cost,
        reason: "opening",
        adjustedAt: new Date(),
        createdBy: context.user.id,
      });
    }

    if (!before) await record(tx, context, "item.added", input.id, { name: input.name });
    else if (before.salePrice !== input.salePrice) {
      await record(tx, context, "item.price", input.id, { name: input.name, from: before.salePrice / 100, to: input.salePrice / 100 });
    } else await record(tx, context, "item.changed", input.id, { name: input.name });
    return { id: input.id };
  });
}

// ------------------------------------------------------------------ Price lists

export const priceListInput = z.object({ name: name });
export const listPriceInput = z.object({ prices: z.array(z.object({ itemId: id, price: paisa.nullable() })).max(1000) });

export function listPriceLists(context: Context) {
  allowRead(context, "items.view");
  return inBusiness(context, (tx) =>
    tx.select({ id: priceLists.id, name: priceLists.name }).from(priceLists).orderBy(priceLists.name),
  );
}

export function addPriceList(context: Context, input: z.infer<typeof priceListInput>) {
  allowWrite(context, "items.edit", "price_lists");
  return inBusiness(context, async (tx) => {
    const listId = uuidv7();
    await tx.insert(priceLists).values({ id: listId, businessId: context.business.id, name: input.name });
    return { id: listId };
  });
}

/** Sets special prices. An empty price goes back to the normal one. */
export function setListPrices(context: Context, listId: string, input: z.infer<typeof listPriceInput>) {
  allowWrite(context, "items.edit", "price_lists");
  return inBusiness(context, async (tx) => {
    const itemIds = input.prices.map((one) => one.itemId);
    if (!itemIds.length) return;
    await tx.delete(listPrices).where(and(eq(listPrices.listId, listId), inArray(listPrices.itemId, itemIds)));
    const rows = input.prices.flatMap(({ itemId, price }) =>
      price === null ? [] : [{ id: uuidv7(), businessId: context.business.id, listId, itemId, price }],
    );
    if (rows.length) await tx.insert(listPrices).values(rows);
  });
}

export function getListPrices(context: Context, listId: string) {
  allowRead(context, "items.view", "price_lists");
  return inBusiness(context, async (tx) => {
    const list = await tx.query.priceLists.findFirst({ where: eq(priceLists.id, listId) });
    if (!list) throw new AppError("not_found", 404);
    const rows = await rowsOf<{ id: string; name: string; salePrice: number; price: number | null }>(
      tx,
      sql`select i.id, i.name, i.sale_price as "salePrice", l.price from items i
          left join list_prices l on l.item_id = i.id and l.list_id = ${listId} where i.active order by i.name`,
    );
    return { name: list.name, rows };
  });
}
