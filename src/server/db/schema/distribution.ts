import { date, index, integer, pgTable, text, unique, uuid } from "drizzle-orm/pg-core";
import { branches } from "./business.ts";
import { cancellable, link, moment, owned, ownedBy, paisa, thousandths } from "./columns.ts";
import { itemPacks, items } from "./items.ts";
import { parties } from "./parties.ts";
import { employees } from "./staff.ts";

/** One delivery trip: which orders a salesman takes on which vehicle. */
export const loads = pgTable(
  "loads",
  {
    ...owned,
    ...cancellable,
    branchId: uuid("branch_id").notNull(),
    serial: integer("serial").notNull(),
    salesmanId: uuid("salesman_id").notNull(),
    vehicle: text("vehicle"),
    day: date("day").notNull(),
    note: text("note"),
    closedAt: moment("closed_at"),
  },
  (table) => [
    ...ownedBy(table),
    link("loads_branch", table.businessId, table.branchId, branches),
    link("loads_salesman", table.businessId, table.salesmanId, employees),
    unique("loads_serial").on(table.businessId, table.serial),
  ],
);

/** An order a booker takes from a customer, to be delivered later. */
export const bookings = pgTable(
  "bookings",
  {
    ...owned,
    ...cancellable,
    branchId: uuid("branch_id").notNull(),
    serial: integer("serial").notNull(),
    bookerId: uuid("booker_id").notNull(),
    partyId: uuid("party_id").notNull(),
    deliverOn: date("deliver_on").notNull(),
    note: text("note"),
    loadId: uuid("load_id"),
  },
  (table) => [
    ...ownedBy(table),
    link("bookings_branch", table.businessId, table.branchId, branches),
    link("bookings_booker", table.businessId, table.bookerId, employees),
    link("bookings_party", table.businessId, table.partyId, parties),
    link("bookings_load", table.businessId, table.loadId, loads),
    unique("bookings_serial").on(table.businessId, table.serial),
    index("bookings_by_load").on(table.businessId, table.loadId),
  ],
);

export const bookingItems = pgTable(
  "booking_items",
  {
    ...owned,
    bookingId: uuid("booking_id").notNull(),
    position: integer("position").notNull(),
    itemId: uuid("item_id").notNull(),
    packId: uuid("pack_id"),
    quantity: thousandths("quantity").notNull(),
    baseQuantity: thousandths("base_quantity").notNull(),
    unitPrice: paisa("unit_price").notNull(),
  },
  (table) => [
    ...ownedBy(table),
    link("booking_items_booking", table.businessId, table.bookingId, bookings),
    link("booking_items_item", table.businessId, table.itemId, items),
    link("booking_items_pack", table.businessId, table.packId, itemPacks),
    index("booking_items_by_booking").on(table.businessId, table.bookingId),
  ],
);
