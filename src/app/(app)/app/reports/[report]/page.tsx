import { notFound, redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ExportButton } from "@/components/app/export-button";
import { PrintButton } from "@/components/app/print-button";
import { Quantity } from "@/components/app/quantity";
import { Empty, Panel, Table } from "@/components/ui/layout";
import { Money } from "@/components/ui/money";
import { When } from "@/components/ui/when";
import type { reports as reportTexts } from "@/messages/reports";
import { pageContext } from "@/server/page";
import { reports, runReport, type ReportColumn, type ReportKey, type ReportRow } from "@/server/services/reports";
import { planHas } from "@/shared/plans";
import { readReportFilter, ReportHeader } from "../report-header";

export default async function ReportPage({ params, searchParams }: PageProps<"/app/reports/[report]">) {
  const context = await pageContext("reports.view");
  const { report: asked } = await params;
  if (!Object.hasOwn(reports, asked)) notFound();
  const key = asked as ReportKey;
  if ("advanced" in reports[key] && !planHas(context.plan, "all_reports")) redirect("/app/locked/all_reports");

  const { days, branch } = readReportFilter(await searchParams);
  const report = await runReport(context, key, days, branch);
  const t = await getTranslations("Reports");

  const columnTitle = (column: ReportColumn) => t(`col_${column.key}` as keyof typeof reportTexts);
  /** Names that start with @ are our own words, so they follow the language. */
  const words = (value: unknown) => {
    const text = String(value ?? "");
    return text.startsWith("@") && t.has(text.slice(1) as keyof typeof reportTexts) ? t(text.slice(1) as keyof typeof reportTexts) : text;
  };
  const sumOf = (column: ReportColumn) => report.rows.reduce((sum, row) => sum + Number(row[column.key] ?? 0), 0);

  function cell(column: ReportColumn, row: ReportRow) {
    const value = row[column.key];
    if (value === null || value === undefined) return <span className="text-soft">–</span>;
    if (column.kind === "money") return <Money paisa={Number(value)} className={Number(value) < 0 ? "text-owed" : ""} />;
    if (column.kind === "quantity") return <Quantity value={Number(value)} unit={String(row.unit ?? "piece")} />;
    if (column.kind === "percent") return `${Number(value) / 100}%`;
    if (column.kind === "day") return <When at={String(value)} />;
    if (column.kind === "number") return value;
    return words(value);
  }

  const isNumber = (column: ReportColumn) => !["text", "day"].includes(column.kind);
  const hasTotals = report.columns.some((column) => column.sum) && report.rows.length > 1;

  return (
    <>
      <ReportHeader context={context} title={t(key)} text={t(`about_${key}`)} days={days} usesPeriod={report.usesPeriod}>
        <ExportButton
          fileName={report.usesPeriod ? `${t(key)} ${days.from} ${days.to}` : t(key)}
          columns={report.columns.map((column) => ({ title: columnTitle(column), kind: column.kind }))}
          rows={report.rows.map((row) => report.columns.map((column) => (column.kind === "text" ? words(row[column.key]) : (row[column.key] ?? null))))}
        />
        <PrintButton />
      </ReportHeader>
      <Panel>
        {report.rows.length === 0 ? (
          <Empty text={t("empty")} />
        ) : (
          <Table<ReportRow>
            rows={report.rows.map((row, index): ReportRow => ({ ...row, index }))}
            rowKey={(row) => String(row.index)}
            columns={report.columns.map((column) => ({ title: columnTitle(column), number: isNumber(column), cell: (row) => cell(column, row) }))}
            footer={
              hasTotals
                ? report.columns.map((column, index) => {
                    if (index === 0) return t("total");
                    if (!column.sum) return null;
                    return column.kind === "money" ? <Money key={column.key} paisa={sumOf(column)} /> : sumOf(column);
                  })
                : undefined
            }
          />
        )}
      </Panel>
    </>
  );
}
