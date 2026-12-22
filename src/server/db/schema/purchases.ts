import { date, index, integer, pgTable, text, unique, uuid } from "drizzle-orm/pg-core";
import { branches } from "./business.ts";
import { cancellable, link, moment, owned, ownedBy, paisa, thousandths } from "./columns.ts";
import { itemPacks, items } from "./items.ts";
import { parties } from "./parties.ts";

export const purchases = pgTable(
  "purchases",
  {
    ...owned,
    ...cancellable,
    branchId: uuid("branch_id").notNull(),
    partyId: uuid("party_id"),
    serial: integer("serial").notNull(),
    supplierBill: text("supplier_bill"),
    purchasedAt: moment("purchased_at").notNull(),
    subtotal: paisa("subtotal").notNull(),
    discount: paisa("discount").notNull(),
    /** Freight, loading and other costs of bringing the stock. */
    charges: paisa("charges").notNull(),
    grandTotal: paisa("grand_total").notNull(),
    dueOn: date("due_on"),
    note: text("note"),
    replacesId: uuid("replaces_id"),
  },
  (table) => [
    ...ownedBy(table),
    link("purchases_branch", table.businessId, table.branchId, branches),
    link("purchases_party", table.businessId, table.partyId, parties),
    link("purchases_replaces", table.businessId, table.replacesId, table),
    unique("purchases_serial").on(table.businessId, table.serial),
    index("purchases_time").on(table.businessId, table.purchasedAt),
    index("purchases_by_party").on(table.businessId, table.partyId),
  ],
);

export const purchaseItems = pgTable(
  "purchase_items",
  {
    ...owned,
    purchaseId: uuid("purchase_id").notNull(),
    position: integer("position").notNull(),
    itemId: uuid("item_id").notNull(),
    packId: uuid("pack_id"),
    quantity: thousandths("quantity").notNull(),
    baseQuantity: thousandths("base_quantity").notNull(),
    unitCost: paisa("unit_cost").notNull(),
    /** What this line really cost, with its share of the discount and charges. */
    total: paisa("total").notNull(),
  },
  (table) => [
    ...ownedBy(table),
    link("purchase_items_purchase", table.businessId, table.purchaseId, purchases),
    link("purchase_items_item", table.businessId, table.itemId, items),
    link("purchase_items_pack", table.businessId, table.packId, itemPacks),
    index("purchase_items_by_purchase").on(table.businessId, table.purchaseId),
    index("purchase_items_by_item").on(table.businessId, table.itemId),
  ],
);

export const purchaseReturns = pgTable(
  "purchase_returns",
  {
    ...owned,
    ...cancellable,
    purchaseId: uuid("purchase_id").notNull(),
    branchId: uuid("branch_id").notNull(),
    serial: integer("serial").notNull(),
    returnedAt: moment("returned_at").notNull(),
    total: paisa("total").notNull(),
    reason: text("reason"),
  },
  (table) => [
    ...ownedBy(table),
    link("purchase_returns_purchase", table.businessId, table.purchaseId, purchases),
    link("purchase_returns_branch", table.businessId, table.branchId, branches),
    unique("purchase_returns_serial").on(table.businessId, table.serial),
  ],
);

export const purchaseReturnItems = pgTable(
  "purchase_return_items",
  {
    ...owned,
    returnId: uuid("return_id").notNull(),
    purchaseItemId: uuid("purchase_item_id").notNull(),
    quantity: thousandths("quantity").notNull(),
    baseQuantity: thousandths("base_quantity").notNull(),
    total: paisa("total").notNull(),
  },
  (table) => [
    ...ownedBy(table),
    link("purchase_return_items_return", table.businessId, table.returnId, purchaseReturns),
    link("purchase_return_items_item", table.businessId, table.purchaseItemId, purchaseItems),
    index("purchase_return_items_by_return").on(table.businessId, table.returnId),
    index("purchase_return_items_by_item").on(table.businessId, table.purchaseItemId),
  ],
);
