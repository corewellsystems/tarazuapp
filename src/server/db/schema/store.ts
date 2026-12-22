import { boolean, index, integer, pgTable, text, unique, uuid } from "drizzle-orm/pg-core";
import { branches } from "./business.ts";
import { link, moment, owned, ownedBy, paisa, thousandths } from "./columns.ts";
import { items } from "./items.ts";
import { sales } from "./sales.ts";

/** The shop's own online store. */
export const stores = pgTable(
  "stores",
  {
    ...owned,
    branchId: uuid("branch_id").notNull(),
    /** The last part of the store's address. */
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    tagline: text("tagline"),
    about: text("about"),
    logoKey: text("logo_key"),
    bannerKey: text("banner_key"),
    colour: text("colour").notNull(),
    whatsapp: text("whatsapp").notNull(),
    deliveryFee: paisa("delivery_fee").notNull().default(0),
    freeDeliveryFrom: paisa("free_delivery_from"),
    minimumOrder: paisa("minimum_order").notNull().default(0),
    isOpen: boolean("is_open").notNull().default(false),
  },
  (table) => [
    ...ownedBy(table),
    unique("stores_one_each").on(table.businessId),
    link("stores_branch", table.businessId, table.branchId, branches),
  ],
);

export const onlineOrders = pgTable(
  "online_orders",
  {
    ...owned,
    serial: integer("serial").notNull(),
    customerName: text("customer_name").notNull(),
    phone: text("phone").notNull(),
    city: text("city").notNull(),
    address: text("address").notNull(),
    note: text("note"),
    deliveryFee: paisa("delivery_fee").notNull(),
    confirmedAt: moment("confirmed_at"),
    sentAt: moment("sent_at"),
    deliveredAt: moment("delivered_at"),
    cancelledAt: moment("cancelled_at"),
    cancelReason: text("cancel_reason"),
    /** The bill made when the order is delivered. */
    saleId: uuid("sale_id"),
  },
  (table) => [
    ...ownedBy(table),
    unique("online_orders_serial").on(table.businessId, table.serial),
    link("online_orders_sale", table.businessId, table.saleId, sales),
  ],
);

export const onlineOrderItems = pgTable(
  "online_order_items",
  {
    ...owned,
    orderId: uuid("order_id").notNull(),
    position: integer("position").notNull(),
    itemId: uuid("item_id").notNull(),
    quantity: thousandths("quantity").notNull(),
    unitPrice: paisa("unit_price").notNull(),
  },
  (table) => [
    ...ownedBy(table),
    link("online_order_items_order", table.businessId, table.orderId, onlineOrders),
    link("online_order_items_item", table.businessId, table.itemId, items),
    index("online_order_items_by_order").on(table.businessId, table.orderId),
  ],
);
