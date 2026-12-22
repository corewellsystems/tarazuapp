import "server-only";
import { and, eq, isNull, sql } from "drizzle-orm";
import { z } from "zod";
import type { PaymentKind } from "@/shared/payments";
import { allowRead, allowWrite, can, inBusiness, type Context } from "../auth/context";
import { registerShifts } from "../db/schema";
import { rowsOf, type BusinessDb } from "../db/with-business";
import { AppError } from "../errors";
import { record } from "./audit";
import { id, note, paisa } from "./inputs";

export const openInput = z.object({ id: id, openingCash: paisa.nullable().transform((value) => value ?? 0) });
export const closeInput = z.object({ countedCash: paisa, note: note.nullable() });

/** The open drawer on this counter. Opening a drawer is optional, so this can be null. */
export async function openShiftId(tx: BusinessDb, context: Context): Promise<string | null> {
  const shift = await tx.query.registerShifts.findFirst({
    columns: { id: true },
    where: and(eq(registerShifts.counterId, context.counter.id), isNull(registerShifts.closedAt)),
  });
  return shift?.id ?? null;
}

export function openRegister(context: Context, input: z.infer<typeof openInput>) {
  allowWrite(context, "sales.create");
  return inBusiness(context, async (tx) => {
    if (await openShiftId(tx, context)) throw new AppError("drawer_already_open", 409);
    await tx.insert(registerShifts).values({
      id: input.id,
      businessId: context.business.id,
      branchId: context.branch.id,
      counterId: context.counter.id,
      openedBy: context.user.id,
      openingCash: input.openingCash,
    });
    await record(tx, context, "register.opened", input.id, { cash: input.openingCash / 100 });
  });
}

/** Saves what was counted. Short or extra cash is worked out, never typed. */
export function closeRegister(context: Context, shiftId: string, input: z.infer<typeof closeInput>) {
  allowWrite(context, "sales.create");
  return inBusiness(context, async (tx) => {
    const { rowCount } = await tx
      .update(registerShifts)
      .set({ closedBy: context.user.id, closedAt: new Date(), countedCash: input.countedCash, note: input.note })
      .where(and(eq(registerShifts.id, shiftId), isNull(registerShifts.closedAt)));
    if (!rowCount) throw new AppError("drawer_not_open", 409);
    await record(tx, context, "register.closed", shiftId, { counted: input.countedCash / 100 });
  });
}

export type Shift = {
  id: string;
  counter: string;
  openedAt: string;
  openedBy: string | null;
  openingCash: number;
  closedAt: string | null;
  closedBy: string | null;
  countedCash: number | null;
  note: string | null;
  /** Opening cash plus all cash in, minus all cash out. */
  expectedCash: number;
  billCount: number;
  billTotal: number;
  /** Each kind of money by method, for the closing summary. */
  parts: { kind: PaymentKind; method: string; methodKind: string; amount: number }[];
};

const shiftQuery = (where: ReturnType<typeof sql>) => sql`
  select r.id, k.code as counter, r.opened_at as "openedAt", o.name as "openedBy", r.opening_cash as "openingCash",
    r.closed_at as "closedAt", c.name as "closedBy", r.counted_cash as "countedCash", r.note,
    (r.opening_cash + coalesce((select sum(amount) from cash_book b where b.shift_id = r.id and b.method_kind = 'cash'), 0))::bigint as "expectedCash",
    (select count(*)::int from sales s where s.shift_id = r.id and s.cancelled_at is null) as "billCount",
    (select coalesce(sum(grand_total), 0)::bigint from sales s where s.shift_id = r.id and s.cancelled_at is null) as "billTotal",
    (select coalesce(json_agg(json_build_object('kind', kind, 'method', method, 'methodKind', method_kind, 'amount', total)), '[]')
      from (select kind, method, method_kind, sum(amount)::bigint as total from cash_book b where b.shift_id = r.id
        group by kind, method, method_kind) as grouped) as parts
  from register_shifts r join counters k on k.id = r.counter_id
  left join auth.users o on o.id = r.opened_by left join auth.users c on c.id = r.closed_by
  where ${where} order by r.opened_at desc limit 60`;

/** This counter's open drawer, and the drawers closed before it. */
export function getRegister(context: Context) {
  allowRead(context, "sales.create");
  return inBusiness(context, async (tx) => {
    const [current] = await rowsOf<Shift>(tx, shiftQuery(sql`r.counter_id = ${context.counter.id} and r.closed_at is null`));
    // A cashier counts the drawer without being told what it should be.
    const seesAll = can(context, "expenses.manage");
    const past = seesAll
      ? await rowsOf<Shift>(tx, shiftQuery(sql`r.branch_id = ${context.branch.id} and r.closed_at is not null`))
      : [];
    return { current: current ?? null, past, seesExpected: seesAll };
  });
}
