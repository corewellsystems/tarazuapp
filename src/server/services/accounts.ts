import "server-only";
import { eq, sql } from "drizzle-orm";
import { uuidv7 } from "uuidv7";
import { z } from "zod";
import { addDays, startOf, today } from "@/shared/dates";
import { accountTypes, type AccountType, type PaymentKind } from "@/shared/payments";
import { allowRead, allowWrite, inBusiness, type Context } from "../auth/context";
import { customAccounts, journalEntries, journalLines } from "../db/schema";
import { nextSerial, rowsOf, type BusinessDb } from "../db/with-business";
import { AppError } from "../errors";
import { isSoldIn, lostBy, lostIn, readAssets } from "./assets";
import { record } from "./audit";
import { day, id, name, paisa, type Period } from "./inputs";

/**
 * The full accounts. They are worked out from the same records as every other
 * screen, through the ledger_entries view, and cover the whole business.
 */

/** Built-in accounts, and what kind each one is. */
export const builtInAccounts = {
  parties: "asset",
  stock: "asset",
  assets: "asset",
  depreciation_total: "asset",
  staff_advances: "asset",
  transfers: "asset",
  tax_payable: "liability",
  salaries_payable: "liability",
  owner: "equity",
  opening: "equity",
  sales: "income",
  extras: "income",
  asset_sale: "income",
  cost_of_sales: "expense",
  stock_losses: "expense",
  salaries: "expense",
  depreciation: "expense",
} as const satisfies Record<string, AccountType>;
export type BuiltInAccount = keyof typeof builtInAccounts;

/** Accounts someone may use in a hand-written entry. The rest belong to bills and payments. */
export const writableAccounts: BuiltInAccount[] = ["owner", "opening", "tax_payable", "salaries", "extras"];

export type AccountRow = {
  account: string;
  /** A name someone typed, such as an expense. Built-in accounts are named by the screen. */
  name: string | null;
  type: AccountType;
  /** Debit minus credit. */
  balance: number;
};

type RawRow = { account: string; balance: number };

/** Accounts with a name someone typed: cash and banks, kinds of expense and income, and their own. */
const namesOfAccounts = (tx: BusinessDb) =>
  rowsOf<{ account: string; name: string; type: AccountType }>(
    tx,
    sql`select 'money:' || id as account, name, 'asset' as type from payment_methods
        union all select kind || ':' || id, name, kind from money_categories
        union all select 'custom:' || id, name, type from custom_accounts`,
  );

/** Adds up every account over some days, with the loss of value of assets included. */
async function readAccounts(tx: BusinessDb, { from, to }: { from: string | null; to: string }): Promise<AccountRow[]> {
  const rows = await rowsOf<RawRow>(
    tx,
    sql`select account, (sum(debit) - sum(credit))::bigint as balance from ledger_entries
        where at < ${startOf(addDays(to, 1))} ${from ? sql`and at >= ${startOf(from)}` : sql``} group by account`,
  );
  const names = await namesOfAccounts(tx);

  const totals = new Map(rows.map((row) => [row.account, row.balance]));
  const add = (account: string, amount: number) => totals.set(account, (totals.get(account) ?? 0) + amount);
  for (const asset of await readAssets(tx)) {
    if (asset.boughtOn > to) continue;
    const lost = lostIn(asset, { from, to });
    add("depreciation", lost);
    add("depreciation_total", -lost);
    if (isSoldIn(asset, { from, to })) {
      // It leaves the books. What was left of its value is set against the money it brought.
      const total = lostBy(asset, asset.disposedOn!);
      add("assets", -asset.cost);
      add("depreciation_total", total);
      add("asset_sale", asset.cost - total);
    }
  }

  return [...totals]
    .filter(([, balance]) => balance !== 0)
    .map(([account, balance]) => {
      const known = names.find((one) => one.account === account);
      const type = known?.type ?? builtInAccounts[account as BuiltInAccount];
      if (!type) throw new Error(`Unknown account ${account}`);
      return { account, name: known?.name ?? null, type, balance };
    });
}

export function getTrialBalance(context: Context, to: string): Promise<AccountRow[]> {
  allowRead(context, "accounts.manage", "accounts");
  return inBusiness(context, async (tx) => {
    const order = Object.fromEntries(accountTypes.map((type, index) => [type, index]));
    return (await readAccounts(tx, { from: null, to })).sort((a, b) => order[a.type]! - order[b.type]! || Math.abs(b.balance) - Math.abs(a.balance));
  });
}

export type BalanceSheet = {
  assets: AccountRow[];
  liabilities: AccountRow[];
  equity: AccountRow[];
  totalAssets: number;
  totalLiabilities: number;
  totalEquity: number;
};

/** What the shop has, what it owes, and what is left for the owner. Both sides are always equal. */
export function getBalanceSheet(context: Context, to: string): Promise<BalanceSheet> {
  allowRead(context, "accounts.manage", "accounts");
  return inBusiness(context, async (tx) => {
    const all = await readAccounts(tx, { from: null, to });
    // Customers who paid in advance and suppliers are both people the shop owes.
    const [sides] = await rowsOf<{ weOwe: number }>(
      tx,
      sql`select coalesce(sum(greatest(-balance, 0)), 0)::bigint as "weOwe"
          from (select party_id, sum(debit - credit) as balance from party_ledger where at < ${startOf(addDays(to, 1))} group by party_id) p`,
    );
    const parties = all.find((row) => row.account === "parties")?.balance ?? 0;
    const rest = all.filter((row) => row.account !== "parties");
    const row = (account: string, type: AccountType, balance: number): AccountRow[] => (balance === 0 ? [] : [{ account, name: null, type, balance }]);

    const assets = [...row("receivables", "asset", parties + sides!.weOwe), ...rest.filter((one) => one.type === "asset")];
    const liabilities = [
      ...row("payables", "liability", sides!.weOwe),
      ...rest.filter((one) => one.type === "liability").map((one) => ({ ...one, balance: -one.balance })),
    ];
    const profit = -rest.filter((one) => one.type === "income" || one.type === "expense").reduce((sum, one) => sum + one.balance, 0);
    const equity = [
      ...rest.filter((one) => one.type === "equity").map((one) => ({ ...one, balance: -one.balance })),
      ...row("profit_so_far", "equity", profit),
    ];
    const sum = (rows: AccountRow[]) => rows.reduce((total, one) => total + one.balance, 0);
    return { assets, liabilities, equity, totalAssets: sum(assets), totalLiabilities: sum(liabilities), totalEquity: sum(equity) };
  });
}

/** Income and expenses of some days, for comparing with the profit and loss report. */
export function getIncomeAccounts(context: Context, days: Period): Promise<AccountRow[]> {
  allowRead(context, "accounts.manage", "accounts");
  return inBusiness(context, async (tx) =>
    (await readAccounts(tx, days)).filter((row) => row.type === "income" || row.type === "expense"),
  );
}

export type CashFlow = { opening: number; closing: number; rows: { kind: PaymentKind; amount: number }[] };

/** Where money came from and where it went, across cash, bank and wallets. */
export function getCashFlow(context: Context, { from, to }: Period): Promise<CashFlow> {
  allowRead(context, "accounts.manage", "accounts");
  return inBusiness(context, async (tx) => {
    const [start] = await rowsOf<{ amount: number }>(
      tx,
      sql`select (coalesce((select sum(opening_balance) from payment_methods), 0)
            + coalesce((select sum(amount) from cash_book where paid_at < ${startOf(from)}), 0))::bigint as amount`,
    );
    const rows = await rowsOf<{ kind: PaymentKind; amount: number }>(
      tx,
      sql`select kind, sum(amount)::bigint as amount from cash_book
          where kind <> 'transfer' and paid_at >= ${startOf(from)} and paid_at < ${startOf(addDays(to, 1))}
          group by kind having sum(amount) <> 0 order by sum(amount) desc`,
    );
    return { opening: start!.amount, rows, closing: start!.amount + rows.reduce((sum, row) => sum + row.amount, 0) };
  });
}

export type LedgerLine = { at: string; kind: string; documentId: string; note: string | null; debit: number; credit: number; balance: number };

/** Every entry of one account in some days, newest first, with a running balance. */
export function getAccountLedger(context: Context, account: string, { from, to }: Period) {
  allowRead(context, "accounts.manage", "accounts");
  return inBusiness(context, async (tx) => {
    const known = (await namesOfAccounts(tx)).find((one) => one.account === account);
    if (!known && !(account in builtInAccounts)) throw new AppError("not_found", 404);
    const lines = await rowsOf<LedgerLine>(
      tx,
      sql`
        select * from (
          select at, kind, document_id as "documentId", note, debit, credit,
            (sum(debit - credit) over (order by at, document_id, debit rows unbounded preceding))::bigint as balance
          from ledger_entries where account = ${account} and at < ${startOf(addDays(to, 1))}
        ) as all_lines where at >= ${startOf(from)} order by at desc, "documentId" desc, debit desc limit 500`,
    );
    return { account, name: known?.name ?? null, lines };
  });
}

// ---------------------------------------------------------- Hand-written entries

export const customAccountInput = z.object({ name: name, type: z.enum(accountTypes) });

export function addCustomAccount(context: Context, input: z.infer<typeof customAccountInput>) {
  allowWrite(context, "accounts.manage", "accounts");
  return inBusiness(context, async (tx) => {
    const accountId = uuidv7();
    await tx.insert(customAccounts).values({ ...input, id: accountId, businessId: context.business.id });
    return { id: accountId };
  });
}

/** Accounts for the entry form: ours, the money accounts, and the ones they made. */
export function listWritableAccounts(context: Context) {
  allowRead(context, "accounts.manage", "accounts");
  return inBusiness(context, async (tx) => {
    const own = await rowsOf<{ account: string; name: string }>(
      tx,
      sql`select 'custom:' || id as account, name from custom_accounts union all select 'money:' || id, name from payment_methods where active order by name`,
    );
    return [...writableAccounts.map((account) => ({ account: account as string, name: null as string | null })), ...own];
  });
}

export const journalInput = z
  .object({
    id: id,
    day: day.refine((value) => value <= today()),
    note: z.string().trim().min(1).max(300),
    lines: z.array(z.object({ account: z.string().max(60), debit: paisa, credit: paisa })).min(2).max(40),
  })
  .refine(
    ({ lines }) => lines.every((line) => (line.debit === 0) !== (line.credit === 0)) && lines.reduce((sum, line) => sum + line.debit - line.credit, 0) === 0,
    { path: ["lines"] },
  );

/** A hand-written entry. Both sides must be equal, or it is refused. */
export function writeJournal(context: Context, input: z.infer<typeof journalInput>) {
  allowWrite(context, "accounts.manage", "accounts");
  return inBusiness(context, async (tx) => {
    if (await tx.$count(journalEntries, eq(journalEntries.id, input.id))) return { id: input.id };
    const allowed = await rowsOf<{ account: string }>(
      tx,
      sql`select 'custom:' || id as account from custom_accounts union all select 'money:' || id from payment_methods`,
    );
    const known = new Set<string>([...writableAccounts, ...allowed.map((row) => row.account)]);
    if (input.lines.some((line) => !known.has(line.account))) throw new AppError("invalid", 422);

    const businessId = context.business.id;
    await tx.insert(journalEntries).values({
      id: input.id,
      businessId,
      serial: await nextSerial(tx, "journal_entries"),
      day: input.day,
      note: input.note,
      createdBy: context.user.id,
    });
    await tx.insert(journalLines).values(input.lines.map((line) => ({ ...line, id: uuidv7(), businessId, entryId: input.id })));
    await record(tx, context, "journal.made", input.id, { note: input.note });
    return { id: input.id };
  });
}

export type JournalRow = {
  id: string;
  serial: number;
  day: string;
  note: string;
  person: string | null;
  cancelledAt: string | null;
  lines: { account: string; name: string | null; debit: number; credit: number }[];
};

export function listJournal(context: Context): Promise<JournalRow[]> {
  allowRead(context, "accounts.manage", "accounts");
  return inBusiness(context, (tx) =>
    rowsOf<JournalRow>(
      tx,
      sql`
        select e.id, e.serial, e.day, e.note, u.name as person, e.cancelled_at as "cancelledAt",
          (select json_agg(json_build_object('account', l.account, 'debit', l.debit, 'credit', l.credit, 'name', coalesce(
              (select name from custom_accounts c where 'custom:' || c.id = l.account), (select name from payment_methods m where 'money:' || m.id = l.account))) order by l.credit)
            from journal_lines l where l.entry_id = e.id) as lines
        from journal_entries e left join auth.users u on u.id = e.created_by order by e.day desc, e.serial desc limit 200`,
    ),
  );
}

export function cancelJournal(context: Context, entryId: string, reason: string | null) {
  allowWrite(context, "accounts.manage", "accounts");
  return inBusiness(context, async (tx) => {
    const entry = await tx.query.journalEntries.findFirst({ where: eq(journalEntries.id, entryId) });
    if (!entry) throw new AppError("not_found", 404);
    if (entry.cancelledAt) throw new AppError("already_cancelled", 409);
    await tx
      .update(journalEntries)
      .set({ cancelledAt: new Date(), cancelledBy: context.user.id, cancelReason: reason })
      .where(eq(journalEntries.id, entryId));
    await record(tx, context, "journal.cancelled", entryId, { note: entry.note });
  });
}
