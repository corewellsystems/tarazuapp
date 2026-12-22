import { boolean, index, integer, pgTable, text, unique, uuid } from "drizzle-orm/pg-core";
import type { Unit } from "../../../shared/units.ts";
import { link, owned, ownedBy, paisa, thousandths } from "./columns.ts";

export const categories = pgTable(
  "categories",
  { ...owned, name: text("name").notNull(), nameUr: text("name_ur") },
  (table) => [...ownedBy(table), unique("categories_name").on(table.businessId, table.name)],
);

export const brands = pgTable("brands", { ...owned, name: text("name").notNull() }, (table) => [
  ...ownedBy(table),
  unique("brands_name").on(table.businessId, table.name),
]);

export const items = pgTable(
  "items",
  {
    ...owned,
    name: text("name").notNull(),
    nameUr: text("name_ur"),
    categoryId: uuid("category_id"),
    brandId: uuid("brand_id"),
    /** A size or colour is an ordinary item linked to its main item. */
    parentId: uuid("parent_id"),
    variant: text("variant"),
    unit: text("unit").$type<Unit>().notNull(),
    salePrice: paisa("sale_price").notNull(),
    taxRate: integer("tax_rate").notNull().default(0),
    lowStockAt: thousandths("low_stock_at").notNull().default(0),
    tracksStock: boolean("tracks_stock").notNull().default(true),
    imageKey: text("image_key"),
    showOnline: boolean("show_online").notNull().default(false),
    onlineText: text("online_text"),
    active: boolean("active").notNull().default(true),
  },
  (table) => [
    ...ownedBy(table),
    link("items_category", table.businessId, table.categoryId, categories),
    link("items_brand", table.businessId, table.brandId, brands),
    link("items_parent", table.businessId, table.parentId, table),
  ],
);

/** A bigger pack of the same item, such as a carton of 12. */
export const itemPacks = pgTable(
  "item_packs",
  {
    ...owned,
    itemId: uuid("item_id").notNull(),
    name: text("name").notNull(),
    /** How much of the item is inside. */
    size: thousandths("size").notNull(),
    salePrice: paisa("sale_price").notNull(),
    active: boolean("active").notNull().default(true),
  },
  (table) => [
    ...ownedBy(table),
    link("item_packs_item", table.businessId, table.itemId, items),
    index("item_packs_by_item").on(table.businessId, table.itemId),
  ],
);

export const barcodes = pgTable(
  "barcodes",
  {
    ...owned,
    code: text("code").notNull(),
    itemId: uuid("item_id").notNull(),
    packId: uuid("pack_id"),
  },
  (table) => [
    ...ownedBy(table),
    unique("barcodes_code").on(table.businessId, table.code),
    link("barcodes_item", table.businessId, table.itemId, items),
    link("barcodes_pack", table.businessId, table.packId, itemPacks),
    index("barcodes_by_item").on(table.businessId, table.itemId),
  ],
);

/** Special prices, such as wholesale. */
export const priceLists = pgTable("price_lists", { ...owned, name: text("name").notNull() }, (table) => [
  ...ownedBy(table),
  unique("price_lists_name").on(table.businessId, table.name),
]);

export const listPrices = pgTable(
  "list_prices",
  {
    ...owned,
    listId: uuid("list_id").notNull(),
    itemId: uuid("item_id").notNull(),
    price: paisa("price").notNull(),
  },
  (table) => [
    ...ownedBy(table),
    link("list_prices_list", table.businessId, table.listId, priceLists),
    link("list_prices_item", table.businessId, table.itemId, items),
    unique("list_prices_once").on(table.businessId, table.listId, table.itemId),
  ],
);
