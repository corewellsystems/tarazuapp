import { sql } from "drizzle-orm";
import {
  bigint,
  foreignKey,
  pgPolicy,
  pgRole,
  primaryKey,
  text,
  timestamp,
  uuid,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";

/** The limited role the app connects with. Created by `pnpm db:setup`. */
export const appRole = pgRole("tarazu_app").existing();
/** The Corewell admin panel's role. It cannot read sales, customers or khata. */
export const platformRole = pgRole("tarazu_platform").existing();

/** Money, in whole paisa. */
export const paisa = (name: string) => bigint(name, { mode: "number" });
/** Quantity, in whole thousandths. */
export const thousandths = (name: string) => bigint(name, { mode: "number" });
export const moment = (name: string) => timestamp(name, { withTimezone: true });

/** Columns on every shop table. The device creates the ID, so a retry never saves twice. */
export const owned = {
  id: uuid("id").notNull(),
  businessId: uuid("business_id").notNull(),
  createdAt: moment("created_at").notNull().defaultNow(),
};

/** Saved documents are cancelled, never changed or deleted. */
export const cancellable = {
  createdBy: text("created_by").notNull(),
  cancelledAt: moment("cancelled_at"),
  cancelledBy: text("cancelled_by"),
  cancelReason: text("cancel_reason"),
};

/**
 * Every shop table must have this. PostgreSQL itself then hides other
 * businesses' rows, even if our own code has a bug.
 */
export function onlyOwnBusiness(businessId: AnyPgColumn) {
  const isOwn = sql`${businessId} = current_business_id()`;
  return pgPolicy("only_own_business", { for: "all", to: appRole, using: isOwn, withCheck: isOwn });
}

type Owned = { businessId: AnyPgColumn; id: AnyPgColumn };

/** The key and the protection for a shop table. */
export function ownedBy(table: Owned) {
  return [primaryKey({ columns: [table.businessId, table.id] }), onlyOwnBusiness(table.businessId)];
}

/**
 * A link to another shop table. The business is part of the link, so a row can
 * never point at another shop's item, customer or bill.
 */
export function link(name: string, businessId: AnyPgColumn, column: AnyPgColumn, to: Owned) {
  return foreignKey({ name, columns: [businessId, column], foreignColumns: [to.businessId, to.id] });
}
