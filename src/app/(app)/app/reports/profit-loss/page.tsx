import { getTranslations } from "next-intl/server";
import { ExportButton } from "@/components/app/export-button";
import { PrintButton } from "@/components/app/print-button";
import { Panel } from "@/components/ui/layout";
import { Money } from "@/components/ui/money";
import { pageContext } from "@/server/page";
import { getProfitAndLoss } from "@/server/services/reports";
import { formatQuantity } from "@/shared/money";
import { readReportFilter, ReportHeader } from "../report-header";

type Row = { name: string; amount: number; strong?: boolean };

export default async function ProfitLossPage({ searchParams }: PageProps<"/app/reports/profit-loss">) {
  const context = await pageContext("reports.view");
  const { days, branch } = readReportFilter(await searchParams);
  const result = await getProfitAndLoss(context, days, branch);
  const t = await getTranslations("Reports");

  const rows: Row[] = [
    { name: t("pl_sales"), amount: result.sales },
    { name: t("pl_cost"), amount: -result.cost },
    { name: t("pl_gross"), amount: result.grossProfit, strong: true },
    ...(result.otherIncome ? [{ name: t("pl_income"), amount: result.otherIncome }] : []),
    ...(result.assetGain ? [{ name: t("pl_asset_gain"), amount: result.assetGain }] : []),
    ...result.expenses.map((one) => ({ name: one.name, amount: -one.amount })),
    ...(result.salaries ? [{ name: t("pl_salaries"), amount: -result.salaries }] : []),
    ...(result.stockLosses ? [{ name: t("pl_losses"), amount: -result.stockLosses }] : []),
    ...(result.depreciation ? [{ name: t("pl_depreciation"), amount: -result.depreciation }] : []),
    { name: t("pl_expenses"), amount: -result.totalExpenses, strong: true },
  ];
  const last: Row = { name: t(result.netProfit < 0 ? "pl_loss" : "pl_net"), amount: result.netProfit, strong: true };

  return (
    <>
      <ReportHeader context={context} title={t("profit_loss")} text={t("about_profit_loss")} days={days}>
        <ExportButton
          fileName={`${t("profit_loss")} ${days.from} ${days.to}`}
          columns={[
            { title: "", kind: "text" },
            { title: t("col_total"), kind: "money" },
          ]}
          rows={[...rows, last].map((row) => [row.name, row.amount])}
        />
        <PrintButton />
      </ReportHeader>

      {result.missingCost > 0 && <p className="mb-4 max-w-2xl rounded-xl bg-brass-tint px-4 py-3">{t("pl_missing", { count: formatQuantity(result.missingCost) })}</p>}

      <Panel className="max-w-2xl">
        <dl>
          {rows.map((row, index) => (
            <div key={index} className={`flex justify-between gap-6 px-5 py-3 ${row.strong ? "border-y border-line bg-canvas/60 font-semibold" : ""}`}>
              <dt>{row.name}</dt>
              <dd>
                <Money paisa={row.amount} />
              </dd>
            </div>
          ))}
          <div className="flex items-baseline justify-between gap-6 border-t-2 border-ink px-5 py-4">
            <dt className="text-xl font-semibold">{last.name}</dt>
            <dd>
              <Money paisa={Math.abs(last.amount)} className={`text-2xl font-bold ${last.amount < 0 ? "text-owed" : "text-paid"}`} />
            </dd>
          </div>
        </dl>
      </Panel>
    </>
  );
}
