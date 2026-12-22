import { boolean, date, index, integer, jsonb, pgTable, text, unique, uuid } from "drizzle-orm/pg-core";
import { branches, counters } from "./business.ts";
import { cancellable, link, moment, owned, ownedBy, paisa, thousandths } from "./columns.ts";
import { bookings } from "./distribution.ts";
import { itemPacks, items } from "./items.ts";
import { parties } from "./parties.ts";

/** The cash drawer, from opening to closing. */
export const registerShifts = pgTable(
  "register_shifts",
  {
    ...owned,
    branchId: uuid("branch_id").notNull(),
    counterId: uuid("counter_id").notNull(),
    openedBy: text("opened_by").notNull(),
    openedAt: moment("opened_at").notNull().defaultNow(),
    openingCash: paisa("opening_cash").notNull(),
    closedBy: text("closed_by"),
    closedAt: moment("closed_at"),
    countedCash: paisa("counted_cash"),
    note: text("note"),
  },
  (table) => [
    ...ownedBy(table),
    link("register_shifts_branch", table.businessId, table.branchId, branches),
    link("register_shifts_counter", table.businessId, table.counterId, counters),
    // A counter can have only one open drawer.
    unique("register_shifts_one_open").on(table.businessId, table.counterId, table.closedAt).nullsNotDistinct(),
  ],
);

export const sales = pgTable(
  "sales",
  {
    ...owned,
    ...cancellable,
    branchId: uuid("branch_id").notNull(),
    counterId: uuid("counter_id").notNull(),
    shiftId: uuid("shift_id"),
    serial: integer("serial").notNull(),
    partyId: uuid("party_id"),
    soldAt: moment("sold_at").notNull(),
    /** What the server worked out with the money module when the bill was saved. */
    subtotal: paisa("subtotal").notNull(),
    discount: paisa("discount").notNull(),
    tax: paisa("tax").notNull(),
    charges: paisa("charges").notNull(),
    roundOff: paisa("round_off").notNull(),
    grandTotal: paisa("grand_total").notNull(),
    /** Cash the customer handed over, to print the change on the receipt again. */
    cashGiven: paisa("cash_given").notNull().default(0),
    dueOn: date("due_on"),
    note: text("note"),
    /** The bill this one corrects. */
    replacesId: uuid("replaces_id"),
    bookingId: uuid("booking_id"),
    /** Printed on receipts made without internet, before a bill number existed. */
    offlineCode: text("offline_code"),
  },
  (table) => [
    ...ownedBy(table),
    link("sales_branch", table.businessId, table.branchId, branches),
    link("sales_counter", table.businessId, table.counterId, counters),
    link("sales_shift", table.businessId, table.shiftId, registerShifts),
    link("sales_party", table.businessId, table.partyId, parties),
    link("sales_replaces", table.businessId, table.replacesId, table),
    link("sales_booking", table.businessId, table.bookingId, bookings),
    unique("sales_serial").on(table.businessId, table.counterId, table.serial),
    index("sales_time").on(table.businessId, table.soldAt),
    index("sales_by_party").on(table.businessId, table.partyId),
  ],
);

export const saleItems = pgTable(
  "sale_items",
  {
    ...owned,
    saleId: uuid("sale_id").notNull(),
    position: integer("position").notNull(),
    itemId: uuid("item_id").notNull(),
    packId: uuid("pack_id"),
    quantity: thousandths("quantity").notNull(),
    /** The same quantity in the item's own unit. One carton of 12 is 12 pieces. */
    baseQuantity: thousandths("base_quantity").notNull(),
    unitPrice: paisa("unit_price").notNull(),
    discount: paisa("discount").notNull(),
    billDiscountShare: paisa("bill_discount_share").notNull(),
    taxRate: integer("tax_rate").notNull(),
    tax: paisa("tax").notNull(),
    total: paisa("total").notNull(),
  },
  (table) => [
    ...ownedBy(table),
    link("sale_items_sale", table.businessId, table.saleId, sales),
    link("sale_items_item", table.businessId, table.itemId, items),
    link("sale_items_pack", table.businessId, table.packId, itemPacks),
    index("sale_items_by_sale").on(table.businessId, table.saleId),
    index("sale_items_by_item").on(table.businessId, table.itemId),
  ],
);

export const saleReturns = pgTable(
  "sale_returns",
  {
    ...owned,
    ...cancellable,
    saleId: uuid("sale_id").notNull(),
    branchId: uuid("branch_id").notNull(),
    shiftId: uuid("shift_id"),
    serial: integer("serial").notNull(),
    returnedAt: moment("returned_at").notNull(),
    total: paisa("total").notNull(),
    reason: text("reason"),
  },
  (table) => [
    ...ownedBy(table),
    link("sale_returns_sale", table.businessId, table.saleId, sales),
    link("sale_returns_branch", table.businessId, table.branchId, branches),
    unique("sale_returns_serial").on(table.businessId, table.serial),
    index("sale_returns_by_sale").on(table.businessId, table.saleId),
  ],
);

export const saleReturnItems = pgTable(
  "sale_return_items",
  {
    ...owned,
    returnId: uuid("return_id").notNull(),
    saleItemId: uuid("sale_item_id").notNull(),
    quantity: thousandths("quantity").notNull(),
    baseQuantity: thousandths("base_quantity").notNull(),
    tax: paisa("tax").notNull(),
    total: paisa("total").notNull(),
    /** False when the item came back damaged and cannot be sold again. */
    backInStock: boolean("back_in_stock").notNull(),
  },
  (table) => [
    ...ownedBy(table),
    link("sale_return_items_return", table.businessId, table.returnId, saleReturns),
    link("sale_return_items_sale_item", table.businessId, table.saleItemId, saleItems),
    index("sale_return_items_by_return").on(table.businessId, table.returnId),
    index("sale_return_items_by_sale_item").on(table.businessId, table.saleItemId),
  ],
);

/** A bill put aside while the customer fetches something. */
export const heldSales = pgTable(
  "held_sales",
  {
    ...owned,
    branchId: uuid("branch_id").notNull(),
    createdBy: text("created_by").notNull(),
    label: text("label").notNull(),
    content: jsonb("content").notNull(),
  },
  (table) => [...ownedBy(table), link("held_sales_branch", table.businessId, table.branchId, branches)],
);
