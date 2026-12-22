import { boolean, date, index, integer, pgTable, text, unique, uuid } from "drizzle-orm/pg-core";
import type { AccountType, MethodKind, PaymentKind } from "../../../shared/payments.ts";
import { branches } from "./business.ts";
import { cancellable, link, moment, owned, ownedBy, paisa } from "./columns.ts";
import { parties } from "./parties.ts";
import { purchaseReturns, purchases } from "./purchases.ts";
import { registerShifts, saleReturns, sales } from "./sales.ts";
import { employees, payslips } from "./staff.ts";

/** Cash, a bank account, Easypaisa, JazzCash and so on. */
export const paymentMethods = pgTable(
  "payment_methods",
  {
    ...owned,
    name: text("name").notNull(),
    kind: text("kind").$type<MethodKind>().notNull(),
    openingBalance: paisa("opening_balance").notNull().default(0),
    active: boolean("active").notNull().default(true),
  },
  (table) => [...ownedBy(table), unique("payment_methods_name").on(table.businessId, table.name)],
);

/** What an expense or other income was for, such as rent. */
export const moneyCategories = pgTable(
  "money_categories",
  {
    ...owned,
    name: text("name").notNull(),
    kind: text("kind").$type<"expense" | "income">().notNull(),
  },
  (table) => [...ownedBy(table), unique("money_categories_name").on(table.businessId, table.kind, table.name)],
);

/** Furniture, a fridge, a motorbike: things the shop keeps and uses. */
export const assets = pgTable(
  "assets",
  {
    ...owned,
    ...cancellable,
    branchId: uuid("branch_id").notNull(),
    name: text("name").notNull(),
    boughtOn: date("bought_on").notNull(),
    cost: paisa("cost").notNull(),
    scrapValue: paisa("scrap_value").notNull(),
    lifeMonths: integer("life_months").notNull(),
    disposedOn: date("disposed_on"),
    disposedFor: paisa("disposed_for"),
  },
  (table) => [...ownedBy(table), link("assets_branch", table.businessId, table.branchId, branches)],
);

/**
 * Every rupee that came in or went out. The cash drawer, khata, cash book and
 * accounts are all worked out from these rows.
 */
export const payments = pgTable(
  "payments",
  {
    ...owned,
    ...cancellable,
    branchId: uuid("branch_id").notNull(),
    shiftId: uuid("shift_id"),
    methodId: uuid("method_id").notNull(),
    direction: text("direction").$type<"in" | "out">().notNull(),
    kind: text("kind").$type<PaymentKind>().notNull(),
    amount: paisa("amount").notNull(),
    paidAt: moment("paid_at").notNull(),
    partyId: uuid("party_id"),
    saleId: uuid("sale_id"),
    saleReturnId: uuid("sale_return_id"),
    purchaseId: uuid("purchase_id"),
    purchaseReturnId: uuid("purchase_return_id"),
    categoryId: uuid("category_id"),
    employeeId: uuid("employee_id"),
    payslipId: uuid("payslip_id"),
    assetId: uuid("asset_id"),
    /** The two sides of moving money, such as from the drawer to the bank. */
    transferId: uuid("transfer_id"),
    note: text("note"),
  },
  (table) => [
    ...ownedBy(table),
    link("payments_branch", table.businessId, table.branchId, branches),
    link("payments_shift", table.businessId, table.shiftId, registerShifts),
    link("payments_method", table.businessId, table.methodId, paymentMethods),
    link("payments_party", table.businessId, table.partyId, parties),
    link("payments_sale", table.businessId, table.saleId, sales),
    link("payments_sale_return", table.businessId, table.saleReturnId, saleReturns),
    link("payments_purchase", table.businessId, table.purchaseId, purchases),
    link("payments_purchase_return", table.businessId, table.purchaseReturnId, purchaseReturns),
    link("payments_category", table.businessId, table.categoryId, moneyCategories),
    link("payments_employee", table.businessId, table.employeeId, employees),
    link("payments_payslip", table.businessId, table.payslipId, payslips),
    link("payments_asset", table.businessId, table.assetId, assets),
    index("payments_time").on(table.businessId, table.paidAt),
    index("payments_by_party").on(table.businessId, table.partyId),
    index("payments_by_sale").on(table.businessId, table.saleId),
    index("payments_by_shift").on(table.businessId, table.shiftId),
  ],
);

/** Accounts for hand-written entries, such as a loan from a friend. */
export const customAccounts = pgTable(
  "custom_accounts",
  {
    ...owned,
    name: text("name").notNull(),
    type: text("type").$type<AccountType>().notNull(),
  },
  (table) => [...ownedBy(table), unique("custom_accounts_name").on(table.businessId, table.name)],
);

export const journalEntries = pgTable(
  "journal_entries",
  {
    ...owned,
    ...cancellable,
    serial: integer("serial").notNull(),
    day: date("day").notNull(),
    note: text("note").notNull(),
  },
  (table) => [...ownedBy(table), unique("journal_entries_serial").on(table.businessId, table.serial)],
);

export const journalLines = pgTable(
  "journal_lines",
  {
    ...owned,
    entryId: uuid("entry_id").notNull(),
    /** A built-in account, or the ID of a custom one. */
    account: text("account").notNull(),
    debit: paisa("debit").notNull(),
    credit: paisa("credit").notNull(),
  },
  (table) => [
    ...ownedBy(table),
    link("journal_lines_entry", table.businessId, table.entryId, journalEntries),
    index("journal_lines_by_entry").on(table.businessId, table.entryId),
  ],
);
