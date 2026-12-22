import { getTranslations } from "next-intl/server";
import { DateRange } from "@/components/app/filters";
import { PrintButton } from "@/components/app/print-button";
import { Panel } from "@/components/ui/layout";
import { Money } from "@/components/ui/money";
import { pageContext } from "@/server/page";
import { getCashFlow, type CashFlow } from "@/server/services/accounts";
import { period } from "@/server/services/inputs";
import { monthOf, today } from "@/shared/dates";

export default async function CashFlowPage({ searchParams }: PageProps<"/app/accounts/cash-flow">) {
  const context = await pageContext("accounts.manage", "accounts");
  const days = period.safeParse(await searchParams).data ?? { from: monthOf(today()), to: today() };
  const flow = await getCashFlow(context, days);
  const t = await getTranslations("Accounts");
  const cameIn = flow.rows.filter((row) => row.amount > 0);
  const wentOut = flow.rows.filter((row) => row.amount < 0);

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">{t("cashFlow")}</h2>
        <div className="no-print flex flex-wrap items-center gap-3">
          <DateRange {...days} />
          <PrintButton />
        </div>
      </div>
      <Panel className="max-w-2xl">
        <Line text={t("opening")} amount={flow.opening} />
        <Group title={t("cameIn")} rows={cameIn} />
        <Group title={t("wentOut")} rows={wentOut} />
        <Line text={t("closing")} amount={flow.closing} />
      </Panel>
    </>
  );
}

function Line({ text, amount }: { text: string; amount: number }) {
  return (
    <p className="flex items-baseline justify-between gap-6 px-5 py-4">
      <span className="font-semibold">{text}</span>
      <Money paisa={amount} className="text-xl font-bold" />
    </p>
  );
}

async function Group({ title, rows }: { title: string; rows: CashFlow["rows"] }) {
  const t = await getTranslations("Accounts");
  if (rows.length === 0) return null;
  return (
    <div className="border-t border-line py-2 last-of-type:border-b">
      <h3 className="px-5 pt-2 text-sm text-soft">{title}</h3>
      <dl>
        {rows.map((row) => (
          <div key={row.kind} className="flex justify-between gap-6 px-5 py-2">
            <dt>{t(`kind_${row.kind}`)}</dt>
            <dd>
              <Money paisa={row.amount} className={row.amount > 0 ? "text-paid" : "text-owed"} />
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
