import { useTranslations } from "next-intl";
import { DateFilter } from "@/components/app/filters";
import { PrintButton } from "@/components/app/print-button";
import { When } from "@/components/ui/when";
import { day } from "@/server/services/inputs";
import { today } from "@/shared/dates";

/** The day someone asked for. Today, to begin with. */
export function readDay(params: Record<string, string | string[] | undefined>): string {
  return day.safeParse(params.to).data ?? today();
}

export function AsOf({ title, to }: { title: string; to: string }) {
  const t = useTranslations("Accounts");
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-xl font-semibold">
        {title}
        <span className="ms-3 hidden text-base font-normal print:inline">
          {t("asOf")} <When at={to} />
        </span>
      </h2>
      <div className="no-print flex flex-wrap items-center gap-3">
        <DateFilter label={t("asOf")} name="to" value={to} />
        <PrintButton />
      </div>
    </div>
  );
}
