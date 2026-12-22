import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { DateRange, SearchBox } from "@/components/app/filters";
import { Badge, Empty, PageHeader, Panel, Table } from "@/components/ui/layout";
import { Money } from "@/components/ui/money";
import { When } from "@/components/ui/when";
import { pageContext } from "@/server/page";
import { listSales, saleFilter } from "@/server/services/sales";

export default async function SalesPage({ searchParams }: PageProps<"/app/sales">) {
  const context = await pageContext("sales.view");
  const filter = saleFilter.parse(await searchParams);
  const rows = await listSales(context, filter);
  const t = await getTranslations("Sale");
  const tCommon = await getTranslations("Common");
  const good = rows.filter((row) => !row.cancelledAt);
  const sum = (pick: (row: (typeof rows)[number]) => number) => good.reduce((total, row) => total + pick(row), 0);

  return (
    <>
      <PageHeader title={t("listTitle")} text={t("billsCount", { count: good.length })} />
      <div className="mb-4 flex flex-wrap gap-2.5">
        <DateRange from={filter.from} to={filter.to} />
        <SearchBox label={t("findBill")} />
      </div>
      <Panel>
        {rows.length === 0 ? (
          <Empty text={t("noBills")} />
        ) : (
          <Table
            rows={rows}
            rowKey={(row) => row.id}
            faded={(row) => row.cancelledAt !== null}
            columns={[
              {
                title: t("number"),
                cell: (row) => (
                  <>
                    <Link href={`/app/sales/${row.id}`} dir="ltr" className="font-semibold underline underline-offset-4">
                      {row.number}
                    </Link>
                    {row.offlineCode && <span className="block text-sm text-soft">{t("receiptCode", { code: row.offlineCode })}</span>}
                  </>
                ),
              },
              { title: tCommon("time"), cell: (row) => <When at={row.soldAt} time /> },
              { title: t("customer"), cell: (row) => row.party ?? <span className="text-soft">{t("walkIn")}</span> },
              { title: t("madeBy"), cell: (row) => <span className="text-soft">{row.person}</span>, wideOnly: true },
              {
                title: t("total"),
                number: true,
                cell: (row) => (
                  <span className="inline-flex items-center gap-2">
                    {row.cancelledAt && <Badge tone="bad">{tCommon("cancelled")}</Badge>}
                    {row.returned > 0 && <Badge tone="warn">{t("returned")}</Badge>}
                    <Money paisa={row.grandTotal} className="font-medium" />
                  </span>
                ),
              },
              {
                title: t("udhaar"),
                number: true,
                cell: (row) => {
                  const left = row.grandTotal - row.received;
                  return left > 0 ? <Money paisa={left} className="text-owed" /> : "–";
                },
              },
            ]}
            footer={[
              tCommon("total"),
              null,
              null,
              null,
              <Money key="total" paisa={sum((row) => row.grandTotal)} />,
              <Money key="udhaar" paisa={sum((row) => row.grandTotal - row.received)} />,
            ]}
          />
        )}
      </Panel>
    </>
  );
}
