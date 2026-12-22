import "server-only";
import { eq, sql } from "drizzle-orm";
import { z } from "zod";
import { planHas } from "@/shared/plans";
import { allowRead, allowWrite, inBusiness, type Context } from "../auth/context";
import { parties } from "../db/schema";
import { rowsOf } from "../db/with-business";
import { AppError } from "../errors";
import { record } from "./audit";
import { address, id, name, paisa, phone } from "./inputs";

export const partyInput = z
  .object({
    id: id,
    name: name,
    phone: phone.nullable(),
    address: address.nullable(),
    area: name.nullable(),
    isCustomer: z.boolean(),
    isSupplier: z.boolean(),
    /** What was owed before using Tarazu, and by whom. */
    openingAmount: paisa.nullable().transform((value) => value ?? 0),
    openingSide: z.enum(["they_owe", "we_owe"]).default("they_owe"),
    creditLimit: paisa.nullable(),
    creditDays: z.int().min(0).max(365).nullable(),
    priceListId: id.nullable().default(null),
    active: z.boolean().default(true),
  })
  .refine((input) => input.isCustomer || input.isSupplier, { path: ["isCustomer"] });

/** Adds a customer or supplier, or changes one if the ID is already saved. */
export function saveParty(context: Context, input: z.infer<typeof partyInput>) {
  allowWrite(context, "parties.edit");
  if (input.priceListId && !planHas(context.plan, "price_lists")) throw new AppError("plan_locked", 403);
  return inBusiness(context, async (tx) => {
    const { openingAmount, openingSide, id: partyId, ...fields } = input;
    const values = { ...fields, openingBalance: openingSide === "they_owe" ? openingAmount : -openingAmount };
    const { rowCount } = await tx.update(parties).set(values).where(eq(parties.id, partyId));
    if (!rowCount) await tx.insert(parties).values({ ...values, id: partyId, businessId: context.business.id });
    await record(tx, context, rowCount ? "party.changed" : "party.added", partyId, { name: input.name });
    return { id: partyId };
  });
}

/** For someone at the counter who may sell on udhaar but not manage every khata. */
export const quickParty = z.object({ id: id, name: name, phone: phone.nullable() });

export function addQuickCustomer(context: Context, input: z.infer<typeof quickParty>) {
  allowWrite(context, "sales.create");
  return inBusiness(context, async (tx) => {
    await tx
      .insert(parties)
      .values({ ...input, businessId: context.business.id, isCustomer: true, isSupplier: false })
      .onConflictDoNothing();
    await record(tx, context, "party.added", input.id, { name: input.name });
    return { id: input.id };
  });
}

export type PartyRow = {
  id: string;
  name: string;
  phone: string | null;
  area: string | null;
  isCustomer: boolean;
  isSupplier: boolean;
  priceListId: string | null;
  creditLimit: number | null;
  creditDays: number | null;
  active: boolean;
  /** More than zero: they owe the shop. Less than zero: the shop owes them. */
  balance: number;
  lastAt: string | null;
  /** The oldest bill that is past its due date, if they still owe. */
  overdueOn: string | null;
};

export function listParties(context: Context, side: "customer" | "supplier" | "all" = "all"): Promise<PartyRow[]> {
  allowRead(context, "parties.view");
  const which = side === "all" ? sql`true` : side === "customer" ? sql`p.is_customer` : sql`p.is_supplier`;
  return inBusiness(context, (tx) =>
    rowsOf<PartyRow>(
      tx,
      sql`
        select p.id, p.name, p.phone, p.area, p.is_customer as "isCustomer", p.is_supplier as "isSupplier",
          p.price_list_id as "priceListId", p.credit_limit as "creditLimit", p.credit_days as "creditDays", p.active,
          coalesce(b.balance, 0) as balance, b.last_at as "lastAt",
          case when b.balance > 0 then (
            select min(s.due_on) from sales s where s.party_id = p.id and s.cancelled_at is null and s.due_on < (now() at time zone 'Asia/Karachi')::date)
          when b.balance < 0 then (
            select min(u.due_on) from purchases u where u.party_id = p.id and u.cancelled_at is null and u.due_on < (now() at time zone 'Asia/Karachi')::date)
          end as "overdueOn"
        from parties p left join party_balances b on b.party_id = p.id
        where ${which}
        order by p.active desc, abs(coalesce(b.balance, 0)) desc, p.name`,
    ),
  );
}

export type LedgerRow = {
  at: string;
  kind: "opening" | "sale" | "sale_return" | "purchase" | "purchase_return" | "received" | "given";
  documentId: string;
  /** The bill or purchase number, if there is one. */
  number: string | null;
  note: string | null;
  debit: number;
  credit: number;
  balance: number;
};

export function getParty(context: Context, partyId: string) {
  allowRead(context, "parties.view");
  return inBusiness(context, async (tx) => {
    const party = await tx.query.parties.findFirst({ where: eq(parties.id, partyId) });
    if (!party) throw new AppError("not_found", 404);
    const ledger = await rowsOf<LedgerRow>(
      tx,
      sql`
        select l.at, l.kind, l.document_id as "documentId", l.note, l.debit, l.credit,
          coalesce(k.code || '-' || lpad(s.serial::text, 5, '0'), 'P-' || p.serial) as number,
          (sum(l.debit - l.credit) over (order by l.at, l.document_id rows unbounded preceding))::bigint as balance
        from party_ledger l
        left join sales s on l.kind = 'sale' and s.id = l.document_id left join counters k on k.id = s.counter_id
        left join purchases p on l.kind = 'purchase' and p.id = l.document_id
        where l.party_id = ${partyId} order by l.at, l.document_id`,
    );
    return { ...party, ledger, balance: ledger.at(-1)?.balance ?? 0 };
  });
}
