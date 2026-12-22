import { LockSimpleIcon } from "@phosphor-icons/react/ssr";
import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { PageHeader } from "@/components/ui/layout";
import { can } from "@/server/auth/context";
import { pageContext } from "@/server/page";
import { listReports } from "@/server/services/reports";

export default async function ReportsPage() {
  const context = await pageContext("reports.view");
  const t = await getTranslations("Reports");
  const tNav = await getTranslations("Nav");
  const all = listReports(context);

  return (
    <>
      <PageHeader title={t("title")} />
      {can(context, "cost.view") && (
        <Link href="/app/reports/profit-loss" className="mb-6 flex max-w-xl flex-col rounded-2xl bg-ink px-6 py-5 text-white shadow-card hover:bg-ink-soft">
          <span className="text-xl font-semibold">{t("profit_loss")}</span>
          <span className="text-white/75">{t("about_profit_loss")}</span>
        </Link>
      )}
      <div className="space-y-7">
        {(["sales", "stock", "money", "people"] as const).map((group) => (
          <section key={group}>
            <h2 className="mb-2.5 text-lg font-semibold">{t(`group_${group}`)}</h2>
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {all
                .filter((report) => report.group === group)
                .map((report) => (
                  <li key={report.key}>
                    <Link
                      href={report.isLocked ? "/app/locked/all_reports" : `/app/reports/${report.key}`}
                      className="flex h-full items-start justify-between gap-3 rounded-2xl border border-line bg-surface px-5 py-4 shadow-card hover:border-ink"
                    >
                      <span>
                        <span className="block font-semibold">{t(report.key)}</span>
                        <span className="block text-sm text-soft">{t(`about_${report.key}`)}</span>
                      </span>
                      {report.isLocked && <LockSimpleIcon size={18} weight="bold" aria-label={tNav("locked")} className="mt-1 shrink-0 text-soft" />}
                    </Link>
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
