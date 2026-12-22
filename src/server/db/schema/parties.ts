import { boolean, index, integer, pgTable, text, uuid } from "drizzle-orm/pg-core";
import { link, owned, ownedBy, paisa } from "./columns.ts";
import { priceLists } from "./items.ts";

/** A customer, a supplier, or both. Everyone has one khata. */
export const parties = pgTable(
  "parties",
  {
    ...owned,
    name: text("name").notNull(),
    phone: text("phone"),
    address: text("address"),
    area: text("area"),
    isCustomer: boolean("is_customer").notNull(),
    isSupplier: boolean("is_supplier").notNull(),
    /** More than zero: they owe the shop. Less than zero: the shop owes them. */
    openingBalance: paisa("opening_balance").notNull().default(0),
    creditLimit: paisa("credit_limit"),
    creditDays: integer("credit_days"),
    priceListId: uuid("price_list_id"),
    active: boolean("active").notNull().default(true),
  },
  (table) => [
    ...ownedBy(table),
    link("parties_price_list", table.businessId, table.priceListId, priceLists),
    index("parties_name").on(table.businessId, table.name),
  ],
);
