import "server-only";
import { sql, type SQL } from "drizzle-orm";
import { z } from "zod";
import { addDays, startOf } from "@/shared/dates";
import type { Permission } from "@/shared/permissions";
import { planHas } from "@/shared/plans";
import { allowRead, inBusiness, type Context } from "../auth/context";
import { rowsOf } from "../db/with-business";
import { AppError } from "../errors";
import { gainOnSale, isSoldIn, lostIn, readAssets } from "./assets";
import { period, type Period } from "./inputs";

/**
 * Every report is one row in the list below: its columns, and the query that
 * fills them. The screen, the printout and the Excel file all read the same
 * answer, so they can never disagree.
 *
 * A return is counted on the day of its bill, in every report.
 */

export type ColumnKind = "text" | "day" | "money" | "number" | "quantity" | "percent";
export type ReportColumn = { key: string; kind: ColumnKind; sum?: boolean };
export type ReportRow = Record<string, string | number | null>;
export type Report = { key: ReportKey; columns: ReportColumn[]; rows: ReportRow[]; usesPeriod: boolean };

type Scope = {
  /** Keeps a moment inside the chosen days. */
  inDays: (column: SQL) => SQL;
  /** Keeps a branch column to the chosen branches. */
  inBranch: (column: SQL) => SQL;
};

type Definition = {
  group: "sales" | "stock" | "money" | "people";
  /** Locked on the Basic plan. */
  advanced?: boolean;
  permission?: Permission;
  usesPeriod?: boolean;
  columns: ReportColumn[];
  query: (scope: Scope) => SQL;
};

const text = (key: string): ReportColumn => ({ key, kind: "text" });
const money = (key: string): ReportColumn => ({ key, kind: "money", sum: true });
const count = (key: string): ReportColumn => ({ key, kind: "number", sum: true });
const quantity = (key: string): ReportColumn => ({ key, kind: "quantity" });

/** Sales, cost, profit and profit percent, from the one view that knows cost. */
const profitColumns = [money("sales"), money("cost"), money("profit"), { key: "margin", kind: "percent" } as ReportColumn];
const profitSums = sql`
  sum(l.net)::bigint as sales, sum(l.cost)::bigint as cost, sum(l.net - l.cost)::bigint as profit,
  case when sum(l.net) > 0 then round(sum(l.net - l.cost) * 10000.0 / sum(l.net))::int end as margin`;

const pakistanDay = (column: SQL) => sql`(${column} at time zone 'Asia/Karachi')::date::text`;

export const reports = {
  daily: {
    group: "sales",
    permission: "cost.view",
    columns: [{ key: "day", kind: "day" }, count("bills"), money("sales"), money("cost"), money("profit"), money("expenses")],
    query: ({ inDays, inBranch }) => sql`
      with sold as (
        select ${pakistanDay(sql`l.sold_at`)} as day, count(distinct l.sale_id)::int as bills, sum(l.net)::bigint as sales, sum(l.cost)::bigint as cost
        from sale_lines l where ${inDays(sql`l.sold_at`)} and ${inBranch(sql`l.branch_id`)} group by 1
      ), spent as (
        select ${pakistanDay(sql`c.paid_at`)} as day, sum(-c.amount)::bigint as expenses
        from cash_book c where c.kind = 'expense' and ${inDays(sql`c.paid_at`)} and ${inBranch(sql`c.branch_id`)} group by 1
      )
      select coalesce(sold.day, spent.day) as day, coalesce(bills, 0) as bills, coalesce(sales, 0) as sales, coalesce(cost, 0) as cost,
        coalesce(sales - cost, 0) as profit, coalesce(expenses, 0) as expenses
      from sold full join spent on spent.day = sold.day order by 1 desc`,
  },
  sales_by_item: {
    group: "sales",
    permission: "cost.view",
    columns: [text("item"), quantity("quantity"), ...profitColumns],
    query: ({ inDays, inBranch }) => sql`
      select i.name as item, i.unit, sum(l.quantity)::bigint as quantity, ${profitSums}
      from sale_lines l join items i on i.id = l.item_id
      where ${inDays(sql`l.sold_at`)} and ${inBranch(sql`l.branch_id`)}
      group by i.id, i.business_id, i.name, i.unit having sum(l.quantity) > 0 or sum(l.cost) > 0 order by sales desc`,
  },
  sales_by_customer: {
    group: "sales",
    permission: "cost.view",
    columns: [text("customer"), count("bills"), ...profitColumns],
    query: ({ inDays, inBranch }) => sql`
      select coalesce(p.name, '@walk_in') as customer, count(distinct l.sale_id)::int as bills, ${profitSums}
      from sale_lines l left join parties p on p.id = l.party_id
      where ${inDays(sql`l.sold_at`)} and ${inBranch(sql`l.branch_id`)} group by p.id, p.name order by sales desc`,
  },
  sales_by_category: {
    group: "sales",
    advanced: true,
    permission: "cost.view",
    columns: [text("category"), ...profitColumns],
    query: ({ inDays, inBranch }) => sql`
      select coalesce(c.name, '@no_category') as category, ${profitSums}
      from sale_lines l join items i on i.id = l.item_id left join categories c on c.id = i.category_id
      where ${inDays(sql`l.sold_at`)} and ${inBranch(sql`l.branch_id`)} group by c.name order by sales desc`,
  },
  sales_by_staff: {
    group: "people",
    advanced: true,
    permission: "cost.view",
    columns: [text("person"), count("bills"), ...profitColumns, money("discount")],
    query: ({ inDays, inBranch }) => sql`
      select coalesce(u.name, '–') as person, count(distinct l.sale_id)::int as bills, ${profitSums}, sum(l.discount)::bigint as discount
      from sale_lines l left join auth.users u on u.id = l.created_by
      where ${inDays(sql`l.sold_at`)} and ${inBranch(sql`l.branch_id`)} group by u.id, u.name order by sales desc`,
  },
  sales_by_hour: {
    group: "sales",
    advanced: true,
    columns: [text("hour"), count("bills"), money("sales")],
    query: ({ inDays, inBranch }) => sql`
      select lpad(extract(hour from s.sold_at at time zone 'Asia/Karachi')::text, 2, '0') || ':00' as hour,
        count(*)::int as bills, sum(s.grand_total)::bigint as sales
      from sales s where s.cancelled_at is null and ${inDays(sql`s.sold_at`)} and ${inBranch(sql`s.branch_id`)} group by 1 order by 1`,
  },
  branches: {
    group: "sales",
    advanced: true,
    permission: "cost.view",
    columns: [text("branch"), count("bills"), ...profitColumns],
    query: ({ inDays, inBranch }) => sql`
      select b.name as branch, count(distinct l.sale_id)::int as bills, ${profitSums}
      from sale_lines l join branches b on b.id = l.branch_id
      where ${inDays(sql`l.sold_at`)} and ${inBranch(sql`l.branch_id`)} group by b.id, b.name order by sales desc`,
  },
  discounts: {
    group: "people",
    advanced: true,
    columns: [{ key: "day", kind: "day" }, text("bill"), text("customer"), text("person"), money("total"), money("discount")],
    query: ({ inDays, inBranch }) => sql`
      select ${pakistanDay(sql`s.sold_at`)} as day, k.code || '-' || lpad(s.serial::text, 5, '0') as bill,
        coalesce(p.name, '@walk_in') as customer, coalesce(u.name, '–') as person, s.grand_total as total, s.discount
      from sales s join counters k on k.id = s.counter_id left join parties p on p.id = s.party_id left join auth.users u on u.id = s.created_by
      where s.cancelled_at is null and s.discount > 0 and ${inDays(sql`s.sold_at`)} and ${inBranch(sql`s.branch_id`)} order by s.sold_at desc`,
  },
  returns: {
    group: "sales",
    advanced: true,
    columns: [{ key: "day", kind: "day" }, text("bill"), text("customer"), text("items"), text("reason"), money("total")],
    query: ({ inDays, inBranch }) => sql`
      select ${pakistanDay(sql`r.returned_at`)} as day, k.code || '-' || lpad(s.serial::text, 5, '0') as bill,
        coalesce(p.name, '@walk_in') as customer, r.reason, r.total,
        (select string_agg(i.name, ', ') from sale_return_items x join sale_items l on l.id = x.sale_item_id join items i on i.id = l.item_id where x.return_id = r.id) as items
      from sale_returns r join sales s on s.id = r.sale_id join counters k on k.id = s.counter_id left join parties p on p.id = s.party_id
      where r.cancelled_at is null and ${inDays(sql`r.returned_at`)} and ${inBranch(sql`r.branch_id`)} order by r.returned_at desc`,
  },
  cancelled: {
    group: "people",
    advanced: true,
    columns: [{ key: "day", kind: "day" }, text("bill"), text("person"), text("reason"), money("total")],
    query: ({ inDays, inBranch }) => sql`
      select ${pakistanDay(sql`s.cancelled_at`)} as day, k.code || '-' || lpad(s.serial::text, 5, '0') as bill,
        coalesce(u.name, '–') as person, s.cancel_reason as reason, s.grand_total as total
      from sales s join counters k on k.id = s.counter_id left join auth.users u on u.id = s.cancelled_by
      where ${inDays(sql`s.cancelled_at`)} and ${inBranch(sql`s.branch_id`)} order by s.cancelled_at desc`,
  },

  stock_value: {
    group: "stock",
    permission: "cost.view",
    usesPeriod: false,
    columns: [text("item"), quantity("quantity"), money("value"), money("sale_value")],
    query: ({ inBranch }) => sql`
      with here as (select item_id, sum(quantity) as quantity from stock_on_hand where ${inBranch(sql`branch_id`)} group by item_id),
        everywhere as (select item_id, sum(quantity) as quantity from stock_on_hand group by item_id)
      select i.name as item, i.unit, h.quantity::bigint as quantity,
        -- Cost is known for the whole business, so a branch gets its share.
        coalesce(round(v.value::numeric * h.quantity / nullif(e.quantity, 0)), 0)::bigint as value,
        round(i.sale_price::numeric * h.quantity / 1000)::bigint as sale_value
      from here h join items i on i.id = h.item_id join everywhere e on e.item_id = h.item_id left join stock_values v on v.item_id = h.item_id
      where h.quantity <> 0 and i.tracks_stock order by value desc`,
  },
  low_stock: {
    group: "stock",
    usesPeriod: false,
    columns: [text("item"), text("category"), quantity("quantity"), quantity("warn_at")],
    query: ({ inBranch }) => sql`
      select i.name as item, coalesce(c.name, '@no_category') as category, i.unit, coalesce(s.quantity, 0)::bigint as quantity, i.low_stock_at as warn_at
      from items i left join categories c on c.id = i.category_id
      left join (select item_id, sum(quantity) as quantity from stock_on_hand where ${inBranch(sql`branch_id`)} group by item_id) s on s.item_id = i.id
      where i.active and i.tracks_stock and coalesce(s.quantity, 0) <= i.low_stock_at order by quantity, i.name`,
  },
  slow_items: {
    group: "stock",
    advanced: true,
    permission: "cost.view",
    columns: [text("item"), quantity("quantity"), money("value"), { key: "last_sold", kind: "day" }],
    query: ({ inDays, inBranch }) => sql`
      select i.name as item, i.unit, s.quantity::bigint as quantity, coalesce(v.value, 0) as value,
        (select ${pakistanDay(sql`max(l.sold_at)`)} from sale_lines l where l.item_id = i.id) as last_sold
      from items i join (select item_id, sum(quantity) as quantity from stock_on_hand where ${inBranch(sql`branch_id`)} group by item_id) s on s.item_id = i.id
      left join stock_values v on v.item_id = i.id
      where s.quantity > 0 and not exists (select 1 from sale_lines l where l.item_id = i.id and ${inDays(sql`l.sold_at`)} and ${inBranch(sql`l.branch_id`)})
      order by value desc`,
  },
  stock_losses: {
    group: "stock",
    advanced: true,
    permission: "cost.view",
    columns: [{ key: "day", kind: "day" }, text("item"), text("why"), quantity("quantity"), money("cost")],
    query: ({ inDays, inBranch }) => sql`
      select ${pakistanDay(sql`a.adjusted_at`)} as day, i.name as item, i.unit, '@reason_' || a.reason as why, -a.quantity as quantity, coalesce(c.cost, 0) as cost
      from stock_adjustments a join items i on i.id = a.item_id left join use_costs c on c.line_id = a.id and c.item_id = a.item_id
      where a.cancelled_at is null and a.quantity < 0 and ${inDays(sql`a.adjusted_at`)} and ${inBranch(sql`a.branch_id`)} order by a.adjusted_at desc`,
  },

  purchases_by_supplier: {
    group: "money",
    permission: "cost.view",
    columns: [text("supplier"), count("purchases"), money("total"), money("paid")],
    query: ({ inDays, inBranch }) => sql`
      select coalesce(s.name, '@no_supplier') as supplier, count(*)::int as purchases, sum(p.grand_total)::bigint as total,
        sum(coalesce((select sum(amount) from payments y where y.purchase_id = p.id and y.cancelled_at is null), 0))::bigint as paid
      from purchases p left join parties s on s.id = p.party_id
      where p.cancelled_at is null and ${inDays(sql`p.purchased_at`)} and ${inBranch(sql`p.branch_id`)} group by s.id, s.name order by total desc`,
  },
  purchases_by_item: {
    group: "stock",
    advanced: true,
    permission: "cost.view",
    columns: [text("item"), quantity("quantity"), money("total")],
    query: ({ inDays, inBranch }) => sql`
      select i.name as item, i.unit, sum(l.base_quantity - coalesce(r.base_quantity, 0))::bigint as quantity, sum(l.total)::bigint as total
      from purchase_items l join purchases p on p.id = l.purchase_id join items i on i.id = l.item_id
      left join purchase_item_returns r on r.purchase_item_id = l.id
      where p.cancelled_at is null and ${inDays(sql`p.purchased_at`)} and ${inBranch(sql`p.branch_id`)} group by i.id, i.name, i.unit order by total desc`,
  },
  expenses: {
    group: "money",
    columns: [text("category"), count("entries"), money("total")],
    query: ({ inDays, inBranch }) => sql`
      select g.name as category, count(*)::int as entries, sum(-c.amount)::bigint as total
      from cash_book c join money_categories g on g.id = c.category_id
      where c.kind = 'expense' and ${inDays(sql`c.paid_at`)} and ${inBranch(sql`c.branch_id`)} group by g.name order by total desc`,
  },
  payments: {
    group: "money",
    advanced: true,
    columns: [text("method"), money("came_in"), money("went_out"), money("net")],
    query: ({ inDays, inBranch }) => sql`
      select c.method, sum(greatest(c.amount, 0))::bigint as came_in, sum(greatest(-c.amount, 0))::bigint as went_out, sum(c.amount)::bigint as net
      from cash_book c where ${inDays(sql`c.paid_at`)} and ${inBranch(sql`c.branch_id`)} group by c.method order by came_in desc`,
  },
  tax: {
    group: "money",
    advanced: true,
    columns: [text("rate"), money("sales"), money("tax")],
    query: ({ inDays, inBranch }) => sql`
      select trim(trailing '.' from trim(trailing '0' from (i.tax_rate / 100.0)::text)) || '%' as rate, sum(l.net)::bigint as sales, sum(l.tax)::bigint as tax
      from sale_lines l join sale_items i on i.id = l.id
      where ${inDays(sql`l.sold_at`)} and ${inBranch(sql`l.branch_id`)} group by i.tax_rate order by i.tax_rate`,
  },

  customer_balances: {
    group: "people",
    usesPeriod: false,
    permission: "parties.view",
    columns: [text("customer"), text("phone"), text("area"), money("owes"), { key: "last_entry", kind: "day" }],
    query: () => sql`
      select p.name as customer, p.phone, p.area, b.balance as owes, ${pakistanDay(sql`b.last_at`)} as last_entry
      from party_balances b join parties p on p.id = b.party_id where b.balance > 0 order by b.balance desc`,
  },
  supplier_balances: {
    group: "people",
    usesPeriod: false,
    permission: "parties.view",
    columns: [text("supplier"), text("phone"), money("we_owe"), { key: "last_entry", kind: "day" }],
    query: () => sql`
      select p.name as supplier, p.phone, -b.balance as we_owe, ${pakistanDay(sql`b.last_at`)} as last_entry
      from party_balances b join parties p on p.id = b.party_id where b.balance < 0 order by b.balance`,
  },
} satisfies Record<string, Definition>;

export type ReportKey = keyof typeof reports;

export const reportFilter = z.object({
  from: z.string().optional(),
  to: z.string().optional(),
  branch: z.enum(["all", "this"]).catch("this").default("this"),
});

function definitionOf(key: string): Definition & { key: ReportKey } {
  if (!Object.hasOwn(reports, key)) throw new AppError("not_found", 404);
  return { ...(reports[key as ReportKey] as Definition), key: key as ReportKey };
}

/** The reports this person may open, with a lock on those their plan does not have. */
export function listReports(context: Context) {
  allowRead(context, "reports.view");
  return (Object.keys(reports) as ReportKey[])
    .map(definitionOf)
    .filter((report) => !report.permission || context.permissions.includes(report.permission))
    .map(({ key, group, advanced }) => ({ key, group, isLocked: Boolean(advanced) && !planHas(context.plan, "all_reports") }));
}

/** The branches a report covers: this one, or every branch the person works in. */
export function branchScope(context: Context, branch: "all" | "this") {
  const ids = branch === "all" ? context.branches.map((one) => one.id) : [context.branch.id];
  return (column: SQL) => sql`${column} in (${sql.join(ids.map((id) => sql`${id}`), sql`, `)})`;
}

export function dayScope({ from, to }: Period) {
  return (column: SQL) => sql`(${column} >= ${startOf(from)} and ${column} < ${startOf(addDays(to, 1))})`;
}

export function runReport(context: Context, key: string, days: Period, branch: "all" | "this"): Promise<Report> {
  const report = definitionOf(key);
  allowRead(context, "reports.view", report.advanced ? "all_reports" : undefined);
  if (report.permission) allowRead(context, report.permission);
  const range = period.parse(days);

  const scope = { inDays: dayScope(range), inBranch: branchScope(context, branch) };
  return inBusiness(context, async (tx) => ({
    key: report.key,
    columns: report.columns,
    usesPeriod: report.usesPeriod !== false,
    rows: await rowsOf<ReportRow>(tx, report.query(scope)),
  }));
}

// -------------------------------------------------------------- Profit and loss

export type ProfitAndLoss = {
  sales: number;
  cost: number;
  stockLosses: number;
  otherIncome: number;
  salaries: number;
  depreciation: number;
  /** Selling an asset for more, or less, than it was still worth. */
  assetGain: number;
  expenses: { name: string; amount: number }[];
  grossProfit: number;
  totalExpenses: number;
  netProfit: number;
  /** Quantity sold before its purchase was entered, so its cost is not known yet. */
  missingCost: number;
};

export function getProfitAndLoss(context: Context, days: Period, branch: "all" | "this"): Promise<ProfitAndLoss> {
  allowRead(context, "reports.view");
  allowRead(context, "cost.view");
  const range = period.parse(days);
  const inDays = dayScope(range);
  const inBranch = branchScope(context, branch);
  const branchIds = branch === "all" ? context.branches.map((one) => one.id) : [context.branch.id];

  return inBusiness(context, async (tx) => {
    const [row] = await rowsOf<{
      sales: number;
      cost: number;
      missing: number;
      extras: number;
      losses: number;
      income: number;
      salaries: number;
      expenses: { name: string; amount: number }[];
    }>(
      tx,
      sql`
        with sold as (
          select coalesce(sum(net), 0)::bigint as sales, coalesce(sum(cost), 0)::bigint as cost, coalesce(sum(missing), 0)::bigint as missing
          from sale_lines where ${inDays(sql`sold_at`)} and ${inBranch(sql`branch_id`)}
        ), extras as (
          -- Delivery charges and rounding, less the rounding given back with returns.
          select coalesce(sum(s.charges + s.round_off + coalesce((
            select sum((select sum(total) from sale_return_items i where i.return_id = r.id) - r.total)
            from sale_returns r where r.sale_id = s.id and r.cancelled_at is null), 0)), 0)::bigint as amount
          from sales s where s.cancelled_at is null and ${inDays(sql`s.sold_at`)} and ${inBranch(sql`s.branch_id`)}
        ), losses as (
          -- Stock taken out at a loss, less stock that was found.
          select (coalesce(sum(c.cost), 0) - coalesce(sum(a.cost) filter (where a.quantity > 0 and a.reason <> 'opening'), 0))::bigint as amount
          from stock_adjustments a left join use_costs c on c.line_id = a.id and c.item_id = a.item_id
          where a.cancelled_at is null and ${inDays(sql`a.adjusted_at`)} and ${inBranch(sql`a.branch_id`)}
        ), freight as (
          -- When goods go back to a supplier, the freight paid on them is lost.
          select coalesce(sum(round(l.total::numeric * i.base_quantity / l.base_quantity) - i.total), 0)::bigint as amount
          from purchase_return_items i join purchase_returns r on r.id = i.return_id join purchase_items l on l.id = i.purchase_item_id
          where r.cancelled_at is null and ${inDays(sql`r.returned_at`)} and ${inBranch(sql`r.branch_id`)}
        ), spent as (
          select g.name, g.kind, sum(abs(c.amount))::bigint as amount
          from cash_book c join money_categories g on g.id = c.category_id
          where c.kind in ('expense', 'income') and ${inDays(sql`c.paid_at`)} and ${inBranch(sql`c.branch_id`)} group by g.name, g.kind
        ), salaries as (
          select coalesce(sum(p.basic - p.absence_deduction + p.extra - p.other_deduction), 0)::bigint as amount
          from payslips p join employees e on e.id = p.employee_id
          where p.cancelled_at is null and ${inDays(sql`least((p.month + interval '1 month' - interval '1 second') at time zone 'Asia/Karachi', p.created_at)`)} and ${inBranch(sql`e.branch_id`)}
        )
        select sold.sales, sold.cost, sold.missing, extras.amount as extras, losses.amount + freight.amount as losses, salaries.amount as salaries,
          (select coalesce(sum(amount), 0)::bigint from spent where kind = 'income') as income,
          (select coalesce(json_agg(json_build_object('name', name, 'amount', amount) order by amount desc), '[]') from spent where kind = 'expense') as expenses
        from sold, extras, losses, freight, salaries`,
    );
    const { sales, cost, missing, extras, losses, income, salaries, expenses } = row!;
    const assets = (await readAssets(tx)).filter((asset) => branchIds.includes(asset.branchId));
    const depreciation = assets.reduce((sum, asset) => sum + lostIn(asset, range), 0);
    const assetGain = assets.filter((asset) => isSoldIn(asset, range)).reduce((sum, asset) => sum + gainOnSale(asset), 0);
    const grossProfit = sales + extras - cost;
    const totalExpenses = expenses.reduce((sum, one) => sum + one.amount, 0) + salaries + depreciation + losses;
    return {
      sales: sales + extras,
      cost,
      stockLosses: losses,
      otherIncome: income,
      salaries,
      depreciation,
      assetGain,
      expenses,
      grossProfit,
      totalExpenses,
      netProfit: grossProfit + income + assetGain - totalExpenses,
      missingCost: missing,
    };
  });
}

// ------------------------------------------------------------------------- Home

export type HomeNumbers = {
  today: { bills: number; sales: number; profit: number | null };
  cashInHand: number | null;
  toReceive: number | null;
  lowStock: { id: string; name: string; unit: string; stock: number }[];
  lowStockCount: number;
  week: { day: string; sales: number }[];
  /** What a new shop has already done, for the first-steps list. */
  has: { items: boolean; suppliers: boolean; purchases: boolean; customers: boolean; sales: boolean };
};

export function getHome(context: Context, today: string): Promise<HomeNumbers> {
  const sees = (permission: Permission) => context.permissions.includes(permission);
  const isToday = dayScope({ from: today, to: today });
  const branch = context.branch.id;
  return inBusiness(context, async (tx) => {
    const [row] = await rowsOf<HomeNumbers>(
      tx,
      sql`
        with low as (
          select i.id, i.name, i.unit, coalesce(s.quantity, 0) as stock
          from items i left join stock_on_hand s on s.item_id = i.id and s.branch_id = ${branch}
          where i.active and i.tracks_stock and coalesce(s.quantity, 0) <= i.low_stock_at
        )
        select
          (select json_build_object('bills', count(distinct sale_id), 'sales', coalesce(sum(net + tax), 0),
              'profit', ${sees("cost.view") ? sql`coalesce(sum(net - cost), 0)` : sql`null::bigint`})
            from sale_lines where branch_id = ${branch} and ${isToday(sql`sold_at`)}) as today,
          ${sees("expenses.manage") ? sql`(select coalesce(sum(balance), 0)::bigint from method_balances where kind = 'cash')` : sql`null`} as "cashInHand",
          ${sees("parties.view") ? sql`(select coalesce(sum(balance), 0)::bigint from party_balances where balance > 0)` : sql`null`} as "toReceive",
          (select coalesce(json_agg(low), '[]') from (select * from low order by stock, name limit 6) low) as "lowStock",
          (select count(*)::int from low) as "lowStockCount",
          (select json_agg(json_build_object('day', d.day::date::text, 'sales', coalesce(s.total, 0)) order by d.day)
            from generate_series(${today}::date - 13, ${today}::date, interval '1 day') as d (day)
            left join (
              select (sold_at at time zone 'Asia/Karachi')::date as day, sum(net + tax)::bigint as total from sale_lines
              where branch_id = ${branch} and sold_at >= ${startOf(addDays(today, -13))} group by 1
            ) s on s.day = d.day) as week,
          json_build_object(
            'items', exists (select 1 from items), 'suppliers', exists (select 1 from parties where is_supplier),
            'purchases', exists (select 1 from purchases), 'customers', exists (select 1 from parties where is_customer),
            'sales', exists (select 1 from sales)) as has`,
    );
    return row!;
  });
}
