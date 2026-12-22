import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { DateFilter } from "@/components/app/filters";
import { Badge, Empty, PageHeader, Panel, Table } from "@/components/ui/layout";
import { Money } from "@/components/ui/money";
import { pageContext } from "@/server/page";
import { getPayroll, type EmployeeRow } from "@/server/services/payroll";
import { listMethods } from "@/server/services/payments";
import { addDays, addMonths, monthOf, today } from "@/shared/dates";
import { formatMoney } from "@/shared/money";
import { AttendanceForm } from "./attendance-form";
import { WorkerActions, WorkerButton } from "./worker-actions";

/** "2026-12", as a month box gives it. This month if it is missing or wrong. */
function readMonth(value: unknown): string {
  return typeof value === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(value) ? `${value}-01` : monthOf(today());
}

export default async function PayrollPage({ searchParams }: PageProps<"/app/payroll">) {
  const context = await pageContext("payroll.manage", "payroll");
  const month = readMonth((await searchParams).month);
  const [people, methods] = await Promise.all([getPayroll(context, month), listMethods(context)]);
  const t = await getTranslations("Payroll");
  const lastDay = addDays(addMonths(month, 1), -1);
  const sum = (pick: (row: EmployeeRow) => number) => people.reduce((total, row) => total + pick(row), 0);

  return (
    <>
      <PageHeader title={t("title")}>
        <DateFilter label={t("month")} name="month" value={month} kind="month" />
        {!context.isReadOnly && <WorkerButton />}
      </PageHeader>

      {people.length === 0 ? (
        <Panel>
          <Empty text={t("empty")} />
        </Panel>
      ) : (
        <div className="space-y-5">
          <Panel>
            <Table
              rows={people}
              rowKey={(row) => row.id}
              columns={[
                {
                  title: t("name"),
                  cell: (row) => (
                    <>
                      <span className="font-semibold">{row.name}</span>
                      <span className="block text-sm text-soft">{row.job}</span>
                    </>
                  ),
                },
                { title: t("salary"), number: true, cell: (row) => <Money paisa={row.monthlySalary} /> },
                { title: t("missed"), number: true, wideOnly: true, cell: (row) => daysMissed(row) || "–" },
                { title: t("advanceOwed"), number: true, cell: (row) => (row.advance ? <Money paisa={row.advance} className="text-owed" /> : "–") },
                { title: t("slip"), cell: (row) => <Slip row={row} /> },
                { title: "", cell: (row) => !context.isReadOnly && <WorkerActions worker={row} month={month} methods={methods} /> },
              ]}
              footer={["", <Money key="salary" paisa={sum((row) => row.monthlySalary)} />, "", <Money key="advance" paisa={sum((row) => row.advance)} />, "", ""]}
            />
          </Panel>
          {!context.isReadOnly && <AttendanceForm key={month} people={people} firstDay={month} lastDay={lastDay < today() ? lastDay : today()} />}
        </div>
      )}
    </>
  );
}

function daysMissed(row: EmployeeRow): number {
  return row.days.reduce((sum, one) => sum + (one.status === "absent" ? 1 : one.status === "half" ? 0.5 : 0), 0);
}

async function Slip({ row }: { row: EmployeeRow }) {
  const t = await getTranslations("Payroll");
  if (!row.payslip) return <span className="text-soft">{t("noSlip")}</span>;
  const left = row.payslip.net - row.payslip.paid;
  return (
    <Link href={`/app/payroll/${row.payslip.id}`} className="inline-flex min-h-11 items-center underline underline-offset-4">
      {left === 0 ? <Badge tone="good">{t("isPaid")}</Badge> : <Badge tone="warn">{t("isPartPaid", { amount: formatMoney(left) })}</Badge>}
    </Link>
  );
}
