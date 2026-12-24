import { sql } from "drizzle-orm";
import { boolean, check, index, integer, jsonb, pgPolicy, pgTable, primaryKey, text, unique, uuid } from "drizzle-orm/pg-core";
import type { Permission, Role } from "../../../shared/permissions.ts";
import type { Plan } from "../../../shared/plans.ts";
import { appRole, link, moment, onlyOwnBusiness, owned, ownedBy, paisa, platformRole } from "./columns.ts";

const everything = sql`true`;

/** Lets the Corewell admin panel reach this table for every business. */
const platformAccess = () =>
  pgPolicy("platform", { for: "all", to: platformRole, using: everything, withCheck: everything });

export const businesses = pgTable(
  "businesses",
  {
    id: uuid("id").primaryKey(),
    /** Used in staff usernames, such as ali.bismillah */
    code: text("code").notNull().unique(),
    name: text("name").notNull(),
    nameUr: text("name_ur"),
    kind: text("kind").notNull(),
    phone: text("phone").notNull(),
    city: text("city").notNull(),
    address: text("address"),
    taxNumber: text("tax_number"),
    allowNegativeStock: boolean("allow_negative_stock").notNull().default(true),
    roundTo: integer("round_to").notNull().default(100),
    grouping: text("grouping").$type<"thousand" | "lakh">().notNull().default("thousand"),
    receiptLanguage: text("receipt_language").$type<"en" | "ur">().notNull().default("en"),
    receiptSize: text("receipt_size").$type<"80" | "58" | "a4">().notNull().default("80"),
    receiptNote: text("receipt_note"),
    suspendedAt: moment("suspended_at"),
    /** The owner closed the shop. It can come back for 30 days, then everything is deleted. */
    closedAt: moment("closed_at"),
    /** Many people share its login, so its setup and logins stay fixed. Only set by scripts/demo. */
    isDemo: boolean("is_demo").notNull().default(false),
    createdAt: moment("created_at").notNull().defaultNow(),
  },
  (table) => [onlyOwnBusiness(table.id), platformAccess()],
);

export const branches = pgTable(
  "branches",
  {
    ...owned,
    name: text("name").notNull(),
    address: text("address"),
    phone: text("phone"),
    active: boolean("active").notNull().default(true),
  },
  (table) => [...ownedBy(table)],
);

export const counters = pgTable(
  "counters",
  {
    ...owned,
    branchId: uuid("branch_id").notNull(),
    /** Starts every bill number from this counter, such as A1 in A1-000123 */
    code: text("code").notNull(),
    active: boolean("active").notNull().default(true),
  },
  (table) => [
    ...ownedBy(table),
    link("counters_branch", table.businessId, table.branchId, branches),
    unique("counters_code").on(table.businessId, table.code),
  ],
);

export const memberships = pgTable(
  "memberships",
  {
    ...owned,
    /** One login belongs to one business. */
    userId: text("user_id").notNull().unique(),
    role: text("role").$type<Role>().notNull(),
    /** Only for the custom role. */
    permissions: text("permissions").array().$type<Permission[]>(),
    /** Null means every branch. */
    branchIds: uuid("branch_ids").array(),
    active: boolean("active").notNull().default(true),
  },
  (table) => [...ownedBy(table)],
);

/** The plan is the best row that covers today. The free trial is a row too. */
export const subscriptions = pgTable(
  "subscriptions",
  {
    ...owned,
    plan: text("plan").$type<Plan>().notNull(),
    kind: text("kind").$type<"trial" | "paid" | "gift">().notNull(),
    startsAt: moment("starts_at").notNull(),
    endsAt: moment("ends_at").notNull(),
    paymentId: uuid("payment_id"),
  },
  (table) => [...ownedBy(table), platformAccess()],
);

/** Days of the mobile app that were paid for or given. The free trial has the app too, see app_ends_at() in 0013. */
export const appAccess = pgTable(
  "app_access",
  {
    ...owned,
    startsAt: moment("starts_at").notNull(),
    endsAt: moment("ends_at").notNull(),
    /** Null when we gave the days. */
    paymentId: uuid("payment_id"),
  },
  (table) => [...ownedBy(table), platformAccess()],
);

export const subscriptionPayments = pgTable(
  "subscription_payments",
  {
    ...owned,
    /** Null when only the mobile app was paid for. */
    plan: text("plan").$type<Plan>(),
    withApp: boolean("with_app").notNull().default(false),
    months: integer("months").notNull(),
    amount: paisa("amount").notNull(),
    method: text("method").notNull(),
    reference: text("reference"),
    proofKey: text("proof_key").notNull(),
    createdBy: text("created_by").notNull(),
    decidedAt: moment("decided_at"),
    decidedBy: text("decided_by"),
    accepted: boolean("accepted"),
    reason: text("reason"),
  },
  (table) => [
    ...ownedBy(table),
    platformAccess(),
    check("subscription_payments_for_something", sql`${table.plan} is not null or ${table.withApp}`),
  ],
);

/** Which reminders were sent, so that nobody gets one twice. A renewed plan has a new end, so it gets its own. */
export const planReminders = pgTable(
  "plan_reminders",
  {
    businessId: uuid("business_id").notNull(),
    reminder: text("reminder").$type<"soon" | "ended" | "app_soon" | "app_ended">().notNull(),
    endsAt: moment("ends_at").notNull(),
    sentAt: moment("sent_at").notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.businessId, table.reminder, table.endsAt] }), platformAccess()],
);

/** One row. What shopkeepers see when they pay or ask for help, and where we hear of a payment. */
export const platformSettings = pgTable(
  "platform_settings",
  {
    id: integer("id").primaryKey().default(1),
    whatsapp: text("whatsapp").notNull(),
    /** Gets an email for every payment. Never shown to shops. */
    email: text("email").notNull(),
    bankName: text("bank_name").notNull(),
    bankTitle: text("bank_title").notNull(),
    bankAccount: text("bank_account").notNull(),
    bankIban: text("bank_iban"),
    /** The words inside the bank's own QR code. We draw the picture from them. */
    bankQr: text("bank_qr"),
    easypaisa: text("easypaisa"),
    jazzcash: text("jazzcash"),
  },
  () => [pgPolicy("everyone_reads", { for: "select", to: appRole, using: everything }), platformAccess()],
);

/** Who did what. The app can add to this and read it, but not change it. */
export const auditLog = pgTable(
  "audit_log",
  {
    ...owned,
    userId: text("user_id").notNull(),
    action: text("action").notNull(),
    subjectId: text("subject_id"),
    details: jsonb("details").$type<Record<string, unknown>>(),
  },
  (table) => [...ownedBy(table), index("audit_log_time").on(table.businessId, table.createdAt)],
);
