import { getLocale, getTranslations } from "next-intl/server";
import { PrintButton } from "@/components/app/print-button";
import { PoweredBy } from "@/components/powered-by";
import { PageHeader, Panel } from "@/components/ui/layout";
import { Money } from "@/components/ui/money";
import { pageContext } from "@/server/page";
import { getPayslip } from "@/server/services/payroll";
import { listMethods } from "@/server/services/payments";
import { SlipActions } from "./slip-actions";

export default async function PayslipPage({ params }: PageProps<"/app/payroll/[id]">) {
  const context = await pageContext("payroll.manage", "payroll");
  const { id } = await params;
  const [slip, methods] = await Promise.all([getPayslip(context, id), listMethods(context)]);
  const t = await getTranslations("Payroll");
  const locale = await getLocale();
  const month = new Intl.DateTimeFormat(locale === "ur" ? "ur-PK" : "en-GB", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(slip.month));

  const rows = [
    { name: t("basic"), amount: slip.basic },
    { name: t("absence", { days: slip.halfDaysMissed / 2 }), amount: -slip.absenceDeduction },
    { name: t("extra"), amount: slip.extra },
    { name: t("otherDeduction"), amount: -slip.otherDeduction },
    { name: t("advanceRecovered"), amount: -slip.advanceRecovered },
  ].filter((row, index) => index === 0 || row.amount !== 0);

  return (
    <>
      <div className="no-print">
        <PageHeader title={t("slip")} text={`${slip.name}, ${month}`}>
          {!slip.cancelledAt && !context.isReadOnly && <SlipActions slip={slip} methods={methods} />}
          <PrintButton />
        </PageHeader>
      </div>
      {slip.cancelledAt && <p className="mb-4 max-w-xl rounded-xl bg-owed-tint px-4 py-3 font-semibold text-owed">{t("wasCancelled")}</p>}

      <Panel className="max-w-xl p-6">
        <p className="text-xl font-semibold">{context.business.name}</p>
        <p className="text-soft">{[context.business.address, context.business.city].filter(Boolean).join(", ")}</p>
        <div className="mt-5 flex flex-wrap justify-between gap-x-8 gap-y-1 border-y border-line py-3">
          <p>
            <span className="font-semibold">{slip.name}</span>
            <span className="block text-sm text-soft">{slip.job}</span>
          </p>
          <p className="font-semibold">{month}</p>
        </div>
        <dl className="mt-3">
          {rows.map((row) => (
            <div key={row.name} className="flex justify-between gap-6 py-1.5">
              <dt>{row.name}</dt>
              <dd>
                <Money paisa={row.amount} />
              </dd>
            </div>
          ))}
          <div className="mt-2 flex items-baseline justify-between gap-6 border-t-2 border-ink pt-3">
            <dt className="text-lg font-semibold">{t("net")}</dt>
            <dd>
              <Money paisa={slip.net} className="text-2xl font-bold" />
            </dd>
          </div>
          {slip.paid > 0 && (
            <div className="flex justify-between gap-6 py-1.5">
              <dt>{t("paid")}</dt>
              <dd>
                <Money paisa={slip.paid} className="text-paid" />
              </dd>
            </div>
          )}
          {slip.paid > 0 && slip.paid < slip.net && (
            <div className="flex justify-between gap-6 py-1.5 font-semibold">
              <dt>{t("toPay")}</dt>
              <dd>
                <Money paisa={slip.net - slip.paid} className="text-owed" />
              </dd>
            </div>
          )}
        </dl>
        {slip.note && <p className="mt-3 text-soft">{slip.note}</p>}
        <div className="mt-14 flex items-end justify-between gap-6">
          <p className="w-48 border-t border-ink pt-1 text-sm">{t("signature")}</p>
          <PoweredBy />
        </div>
      </Panel>
    </>
  );
}
