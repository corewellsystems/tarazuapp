import { getTranslations } from "next-intl/server";
import { DateRange, SelectFilter } from "@/components/app/filters";
import { PageHeader } from "@/components/ui/layout";
import { When } from "@/components/ui/when";
import type { Context } from "@/server/auth/context";
import { monthOf, today } from "@/shared/dates";
import { period } from "@/server/services/inputs";
import { reportFilter } from "@/server/services/reports";

type Params = Record<string, string | string[] | undefined>;

/** The days and branches someone asked for. This month in this branch, to begin with. */
export function readReportFilter(params: Params) {
  const { branch } = reportFilter.parse(params);
  const days = period.safeParse(params).data ?? { from: monthOf(today()), to: today() };
  return { days, branch };
}

type ReportHeaderProps = {
  context: Context;
  title: string;
  text: string;
  days: { from: string; to: string };
  usesPeriod?: boolean;
  children?: React.ReactNode;
};

export async function ReportHeader({ context, title, text, days, usesPeriod = true, children }: ReportHeaderProps) {
  const t = await getTranslations("Reports");
  const tCommon = await getTranslations("Common");
  return (
    <>
      <div className="hidden print:block">
        <p className="text-lg font-semibold">{context.business.name}</p>
      </div>
      <PageHeader title={title} text={<span className="print:hidden">{text}</span>}>
        <div className="no-print flex flex-wrap gap-2.5">{children}</div>
      </PageHeader>
      {usesPeriod && (
        <p className="mb-3 hidden print:block">
          <When at={days.from} /> – <When at={days.to} />
        </p>
      )}
      <div className="no-print mb-4 flex flex-wrap items-center gap-2.5">
        {usesPeriod && <DateRange {...days} />}
        {context.branches.length > 1 && (
          <SelectFilter
            label={tCommon("branch")}
            name="branch"
            options={[
              { value: "", label: `${t("thisBranch")}: ${context.branch.name}` },
              { value: "all", label: tCommon("allBranches") },
            ]}
          />
        )}
      </div>
    </>
  );
}
