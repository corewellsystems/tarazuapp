import { index, integer, pgTable, text, unique, uuid } from "drizzle-orm/pg-core";
import type { AdjustmentReason } from "../../../shared/stock.ts";
import { branches } from "./business.ts";
import { cancellable, link, moment, owned, ownedBy, paisa, thousandths } from "./columns.ts";
import { items } from "./items.ts";

/** Stock that changed without a sale or purchase. There is no stock column anywhere. */
export const stockAdjustments = pgTable(
  "stock_adjustments",
  {
    ...owned,
    ...cancellable,
    branchId: uuid("branch_id").notNull(),
    itemId: uuid("item_id").notNull(),
    /** More than zero adds stock, less than zero removes it. */
    quantity: thousandths("quantity").notNull(),
    /** Total cost of stock that was added. */
    cost: paisa("cost").notNull().default(0),
    reason: text("reason").$type<AdjustmentReason>().notNull(),
    note: text("note"),
    adjustedAt: moment("adjusted_at").notNull(),
  },
  (table) => [
    ...ownedBy(table),
    link("stock_adjustments_branch", table.businessId, table.branchId, branches),
    link("stock_adjustments_item", table.businessId, table.itemId, items),
    index("stock_adjustments_by_item").on(table.businessId, table.itemId),
  ],
);

export const stockTransfers = pgTable(
  "stock_transfers",
  {
    ...owned,
    ...cancellable,
    serial: integer("serial").notNull(),
    fromBranchId: uuid("from_branch_id").notNull(),
    toBranchId: uuid("to_branch_id").notNull(),
    movedAt: moment("moved_at").notNull(),
    note: text("note"),
  },
  (table) => [
    ...ownedBy(table),
    link("stock_transfers_from", table.businessId, table.fromBranchId, branches),
    link("stock_transfers_to", table.businessId, table.toBranchId, branches),
    unique("stock_transfers_serial").on(table.businessId, table.serial),
  ],
);

export const stockTransferItems = pgTable(
  "stock_transfer_items",
  {
    ...owned,
    transferId: uuid("transfer_id").notNull(),
    itemId: uuid("item_id").notNull(),
    quantity: thousandths("quantity").notNull(),
  },
  (table) => [
    ...ownedBy(table),
    link("stock_transfer_items_transfer", table.businessId, table.transferId, stockTransfers),
    link("stock_transfer_items_item", table.businessId, table.itemId, items),
    index("stock_transfer_items_by_transfer").on(table.businessId, table.transferId),
    index("stock_transfer_items_by_item").on(table.businessId, table.itemId),
  ],
);
