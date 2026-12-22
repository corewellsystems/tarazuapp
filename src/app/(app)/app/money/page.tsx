import { getTranslations } from "next-intl/server";
import { DateRange } from "@/components/app/filters";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Empty, Figure, PageHeader, Panel, Table } from "@/components/ui/layout";
import { Money } from "@/components/ui/money";
import { When } from "@/components/ui/when";
import { pageContext } from "@/server/page";
import { period } from "@/server/services/inputs";
import { listCash, listMethodBalances, listMoneyCategories } from "@/server/services/payments";
import { today } from "@/shared/dates";
import { MoneyActions, MethodList } from "./money-actions";

export default async function MoneyPage({ searchParams }: PageProps<"/app/money">) {
  const context = await pageContext("expenses.manage");
  const range = period.safeParse(await searchParams).data ?? { from: today(), to: today() };
  const [rows, methods, categories] = await Promise.all([listCash(context, range), listMethodBalances(context), listMoneyCategories(context)]);
  const t = await getTranslations("Money");
  const tCommon = await getTranslations("Common");
  const sum = (sign: 1 | -1) => rows.reduce((total, row) => total + Math.max(row.amount * sign, 0), 0);

  return (
    <>
      <PageHeader title={t("title")}>
        {!context.isReadOnly && <MoneyActions methods={methods.filter((method) => method.active)} categories={categories} />}
      </PageHeader>

      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        {methods
          .filter((method) => method.active)
          .map((method) => (
            <Figure key={method.id} label={method.name} tone={method.balance < 0 ? "bad" : undefined}>
              <Money paisa={method.balance} />
            </Figure>
          ))}
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">{t("cashBook")}</h2>
        <DateRange {...range} />
      </div>
      <Panel>
        {rows.length === 0 ? (
          <Empty text={t("empty")} />
        ) : (
          <Table
            rows={rows}
            rowKey={(row) => row.id}
            columns={[
              { title: tCommon("time"), cell: (row) => <When at={row.at} time /> },
              {
                title: t("forWhat"),
                cell: (row) => (
                  <>
                    <span className="font-medium">
                      {t(`kind_${row.kind}`)}
                      {row.about && `: ${row.about}`}
                    </span>
                    {row.note && <span className="block text-sm text-soft">{row.note}</span>}
                  </>
                ),
              },
              { title: t("method"), cell: (row) => row.method, wideOnly: true },
              { title: tCommon("person"), cell: (row) => <span className="text-soft">{row.person}</span>, wideOnly: true },
              { title: t("in"), number: true, cell: (row) => (row.amount > 0 ? <Money paisa={row.amount} className="text-paid" /> : "") },
              { title: t("out"), number: true, cell: (row) => (row.amount < 0 ? <Money paisa={-row.amount} className="text-owed" /> : "") },
              {
                title: "",
                cell: (row) =>
                  row.canCancel &&
                  !context.isReadOnly && (
                    <ConfirmButton look="quiet" size="small" title={`${t("cancelEntry")}?`} text={t("cancelText")} confirmLabel={t("cancelEntry")} path={`/api/v1/payments/${row.id}/cancel`} asksReason>
                      {tCommon("remove")}
                    </ConfirmButton>
                  ),
              },
            ]}
            footer={[tCommon("total"), null, null, null, <Money key="in" paisa={sum(1)} />, <Money key="out" paisa={sum(-1)} />, null]}
          />
        )}
      </Panel>

      <MethodList methods={methods} />
    </>
  );
}
