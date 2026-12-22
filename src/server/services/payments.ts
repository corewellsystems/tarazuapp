import "server-only";
import { and, eq, isNull, sql, type SQL } from "drizzle-orm";
import { uuidv7 } from "uuidv7";
import { z } from "zod";
import { addDays, startOf } from "@/shared/dates";
import { methodKinds, type MethodKind, type PaymentKind } from "@/shared/payments";
import { allowRead, allowWrite, inBusiness, type Context } from "../auth/context";
import { moneyCategories, paymentMethods, payments } from "../db/schema";
import { rowsOf, type BusinessDb } from "../db/with-business";
import { AppError } from "../errors";
import { record } from "./audit";
import { id, name, note, paisa, pastMoment, type Period } from "./inputs";
import { openShiftId } from "./register";

/** One way of paying part of a bill. */
export const paymentPart = z.object({ methodId: id, amount: paisa.min(1) });
export type PaymentPart = z.infer<typeof paymentPart>;

const amount = paisa.min(1);

/** Adds up cash and everything else, because only cash can have change. */
export async function splitPayments(tx: BusinessDb, parts: PaymentPart[]) {
  if (!parts.length) return { parts: [], cash: 0, other: 0 };
  const methods = await tx.select().from(paymentMethods);
  const withKind = parts.map((part) => {
    const method = methods.find((one) => one.id === part.methodId);
    if (!method) throw new AppError("not_found", 404);
    return { ...part, isCash: method.kind === "cash" };
  });
  const sum = (isCash: boolean) => withKind.filter((part) => part.isCash === isCash).reduce((total, part) => total + part.amount, 0);
  return { parts: withKind, cash: sum(true), other: sum(false) };
}

type PaymentLinks = Partial<
  Pick<
    typeof payments.$inferInsert,
    "partyId" | "saleId" | "saleReturnId" | "purchaseId" | "purchaseReturnId" | "categoryId" | "employeeId" | "payslipId" | "assetId" | "transferId" | "note"
  >
>;

/** Writes the money that really moved. Change is taken out of the cash part. */
export async function addPayments(
  tx: BusinessDb,
  context: Context,
  input: {
    parts: (PaymentPart & { isCash?: boolean; id?: string })[];
    change?: number;
    direction: "in" | "out";
    kind: PaymentKind;
    paidAt: Date;
    shiftId: string | null;
    links?: PaymentLinks;
  },
): Promise<void> {
  let change = input.change ?? 0;
  const rows = input.parts.flatMap((part) => {
    const given = part.isCash ? Math.min(change, part.amount) : 0;
    change -= given;
    const kept = part.amount - given;
    if (kept === 0) return [];
    return [
      {
        ...input.links,
        id: part.id ?? uuidv7(),
        businessId: context.business.id,
        branchId: context.branch.id,
        shiftId: input.shiftId,
        methodId: part.methodId,
        direction: input.direction,
        kind: input.kind,
        amount: kept,
        paidAt: input.paidAt,
        createdBy: context.user.id,
      },
    ];
  });
  if (rows.length) await tx.insert(payments).values(rows);
}

export async function cancelPaymentsOf(tx: BusinessDb, context: Context, which: SQL): Promise<void> {
  await tx
    .update(payments)
    .set({ cancelledAt: new Date(), cancelledBy: context.user.id })
    .where(and(which, isNull(payments.cancelledAt)));
}

// --------------------------------------------------- Expenses, income and khata

export const moneyEntry = z.object({
  id: id,
  /** expense and income have a category. owner is money the owner puts in or takes out. */
  kind: z.enum(["expense", "income", "owner_in", "owner_out"]),
  methodId: id,
  amount: amount,
  category: name.nullable(),
  note: note.nullable(),
  paidAt: pastMoment.optional(),
});

async function categoryId(tx: BusinessDb, context: Context, kind: "expense" | "income", text: string) {
  const [row] = await rowsOf<{ id: string }>(
    tx,
    sql`insert into money_categories (id, business_id, name, kind) values (${uuidv7()}, ${context.business.id}, ${text}, ${kind})
        on conflict (business_id, kind, name) do update set name = excluded.name returning id`,
  );
  return row!.id;
}

export function addMoneyEntry(context: Context, input: z.infer<typeof moneyEntry>) {
  allowWrite(context, "expenses.manage");
  return inBusiness(context, async (tx) => {
    const isOwner = input.kind === "owner_in" || input.kind === "owner_out";
    const kind = isOwner ? "owner" : (input.kind as "expense" | "income");
    if (!isOwner && !input.category) throw new AppError("invalid", 422);
    if (await isSaved(tx, input.id)) return { id: input.id };

    await addPayments(tx, context, {
      parts: [{ id: input.id, methodId: input.methodId, amount: input.amount }],
      direction: input.kind === "income" || input.kind === "owner_in" ? "in" : "out",
      kind,
      paidAt: input.paidAt ?? new Date(),
      shiftId: await openShiftId(tx, context),
      links: {
        categoryId: kind === "owner" ? null : await categoryId(tx, context, kind, input.category!),
        note: input.note,
      },
    });
    await record(tx, context, "payment.made", input.id, { kind: input.kind, amount: input.amount / 100, category: input.category });
    return { id: input.id };
  });
}

export const khataPayment = z.object({
  id: id,
  partyId: id,
  direction: z.enum(["in", "out"]),
  methodId: id,
  amount: amount,
  note: note.nullable(),
  paidAt: pastMoment.optional(),
});

/** Money received from, or given to, a customer or supplier. An advance is the same thing. */
export function addKhataPayment(context: Context, input: z.infer<typeof khataPayment>) {
  allowWrite(context, "khata.settle");
  return inBusiness(context, async (tx) => {
    if (await isSaved(tx, input.id)) return { id: input.id };
    await addPayments(tx, context, {
      parts: [{ id: input.id, methodId: input.methodId, amount: input.amount }],
      direction: input.direction,
      kind: "khata",
      paidAt: input.paidAt ?? new Date(),
      shiftId: await openShiftId(tx, context),
      links: { partyId: input.partyId, note: input.note },
    });
    await record(tx, context, "payment.made", input.id, { direction: input.direction, amount: input.amount / 100 });
    return { id: input.id };
  });
}

export const moneyTransfer = z
  .object({ id, fromMethodId: id, toMethodId: id, amount, note: note.nullable() })
  .refine((input) => input.fromMethodId !== input.toMethodId, { path: ["toMethodId"] });

/** Moves money between cash, bank and wallets, such as depositing the day's cash. */
export function transferMoney(context: Context, input: z.infer<typeof moneyTransfer>) {
  allowWrite(context, "expenses.manage");
  return inBusiness(context, async (tx) => {
    if (await isSaved(tx, input.id)) return { id: input.id };
    const shared = {
      kind: "transfer" as const,
      paidAt: new Date(),
      shiftId: await openShiftId(tx, context),
      links: { transferId: input.id, note: input.note },
    };
    await addPayments(tx, context, { ...shared, direction: "out", parts: [{ id: input.id, methodId: input.fromMethodId, amount: input.amount }] });
    await addPayments(tx, context, { ...shared, direction: "in", parts: [{ methodId: input.toMethodId, amount: input.amount }] });
    await record(tx, context, "payment.made", input.id, { kind: "transfer", amount: input.amount / 100 });
    return { id: input.id };
  });
}

async function isSaved(tx: BusinessDb, paymentId: string): Promise<boolean> {
  return (await tx.$count(payments, eq(payments.id, paymentId))) > 0;
}

/** Payments that stand alone. A bill's own payment is cancelled with its bill. */
const standsAlone: PaymentKind[] = ["khata", "expense", "income", "owner", "transfer", "staff_advance", "salary"];

export function cancelPayment(context: Context, paymentId: string, reason: string | null) {
  allowWrite(context, "expenses.manage");
  return inBusiness(context, async (tx) => {
    const [row] = await rowsOf<{ kind: PaymentKind; amount: number; transferId: string | null; cancelled: boolean; closed: boolean }>(
      tx,
      sql`select p.kind, p.amount, p.transfer_id as "transferId", p.cancelled_at is not null as cancelled,
            exists (select 1 from register_shifts r where r.id = p.shift_id and r.closed_at is not null) as closed
          from payments p where p.id = ${paymentId}`,
    );
    if (!row || !standsAlone.includes(row.kind)) throw new AppError("not_found", 404);
    if (row.cancelled) throw new AppError("already_cancelled", 409);
    if (row.closed) throw new AppError("drawer_closed", 409);

    await tx
      .update(payments)
      .set({ cancelledAt: new Date(), cancelledBy: context.user.id, cancelReason: reason })
      .where(row.transferId ? eq(payments.transferId, row.transferId) : eq(payments.id, paymentId));
    await record(tx, context, "payment.cancelled", paymentId, { amount: row.amount / 100, reason });
  });
}

// ---------------------------------------------------------------- Seeing money

export type MethodRow = { id: string; name: string; kind: MethodKind; active: boolean; openingBalance: number; balance: number };

/** For choosing how to pay. No balances, so anyone who sells can see it. */
export function listMethods(context: Context) {
  return inBusiness(context, (tx) =>
    tx
      .select({ id: paymentMethods.id, name: paymentMethods.name, kind: paymentMethods.kind })
      .from(paymentMethods)
      .where(eq(paymentMethods.active, true))
      .orderBy(sql`array_position(array['cash','wallet','bank','card'], ${paymentMethods.kind}), ${paymentMethods.createdAt}`),
  );
}

export function listMethodBalances(context: Context): Promise<MethodRow[]> {
  allowRead(context, "expenses.manage");
  return inBusiness(context, (tx) =>
    rowsOf<MethodRow>(
      tx,
      sql`select b.method_id as id, b.name, b.kind, b.active, b.balance, m.opening_balance as "openingBalance"
          from method_balances b join payment_methods m on m.id = b.method_id
          order by b.active desc, array_position(array['cash','wallet','bank','card'], b.kind), b.name`,
    ),
  );
}

export const methodInput = z.object({
  name: name,
  kind: z.enum(methodKinds),
  openingBalance: paisa.nullable().transform((value) => value ?? 0),
  active: z.boolean().default(true),
});

export function saveMethod(context: Context, methodId: string | null, input: z.infer<typeof methodInput>) {
  allowWrite(context, "expenses.manage");
  return inBusiness(context, async (tx) => {
    if (methodId) await tx.update(paymentMethods).set(input).where(eq(paymentMethods.id, methodId));
    else await tx.insert(paymentMethods).values({ ...input, id: uuidv7(), businessId: context.business.id });
  });
}

export function listMoneyCategories(context: Context) {
  allowRead(context, "expenses.manage");
  return inBusiness(context, (tx) =>
    tx
      .select({ name: moneyCategories.name, kind: moneyCategories.kind })
      .from(moneyCategories)
      .orderBy(moneyCategories.name),
  );
}

export type CashRow = {
  id: string;
  at: string;
  kind: PaymentKind;
  method: string;
  about: string | null;
  note: string | null;
  person: string | null;
  amount: number;
  canCancel: boolean;
};

/** Every rupee in and out of this branch in a range of days. */
export function listCash(context: Context, { from, to }: Period, only?: PaymentKind): Promise<CashRow[]> {
  allowRead(context, "expenses.manage");
  return inBusiness(context, (tx) =>
    rowsOf<CashRow>(
      tx,
      sql`
        select c.id, c.paid_at as at, c.kind, c.method, coalesce(g.name, p.name, e.name) as about, c.note, u.name as person, c.amount,
          c.kind = any (${sql.raw(`array['${standsAlone.join("','")}']`)}) as "canCancel"
        from cash_book c
        left join money_categories g on g.id = c.category_id left join parties p on p.id = c.party_id
        left join employees e on e.id = c.employee_id left join auth.users u on u.id = c.created_by
        -- A journal entry belongs to the whole business, so every branch shows it.
        where (c.branch_id = ${context.branch.id} or c.branch_id is null) and c.paid_at >= ${startOf(from)} and c.paid_at < ${startOf(addDays(to, 1))}
          ${only ? sql`and c.kind = ${only}` : sql``}
        order by c.paid_at desc limit 1000`,
    ),
  );
}
