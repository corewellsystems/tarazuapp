import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { DateRange } from "@/components/app/filters";
import { LinkButton } from "@/components/ui/button";
import { Badge, Empty, PageHeader, Panel, Table } from "@/components/ui/layout";
import { Money } from "@/components/ui/money";
import { When } from "@/components/ui/when";
import { pageContext } from "@/server/page";
import { period } from "@/server/services/inputs";
import { listPurchases } from "@/server/services/purchases";
import { monthOf, today } from "@/shared/dates";

export default async function PurchasesPage({ searchParams }: PageProps<"/app/purchases">) {
  const context = await pageContext("purchases.manage");
  const asked = period.safeParse(await searchParams);
  const range = asked.data ?? { from: monthOf(today()), to: today() };
  const rows = await listPurchases(context, range);
  const t = await getTranslations("Purchase");
  const tCommon = await getTranslations("Common");
  const good = rows.filter((row) => !row.cancelledAt);

  return (
    <>
      <PageHeader title={t("title")}>
        <LinkButton look="main" href="/app/purchases/new">
          {t("add")}
        </LinkButton>
      </PageHeader>
      <div className="mb-4">
        <DateRange {...range} />
      </div>
      <Panel>
        {rows.length === 0 ? (
          <Empty text={t("empty")}>
            <LinkButton href="/app/purchases/new">{t("add")}</LinkButton>
          </Empty>
        ) : (
          <Table
            rows={rows}
            rowKey={(row) => row.id}
            faded={(row) => row.cancelledAt !== null}
            columns={[
              {
                title: t("number"),
                cell: (row) => (
                  <Link href={`/app/purchases/${row.id}`} dir="ltr" className="font-semibold underline underline-offset-4">
                    P-{row.serial}
                  </Link>
                ),
              },
              { title: tCommon("date"), cell: (row) => <When at={row.at} /> },
              { title: t("supplier"), cell: (row) => row.supplier ?? <span className="text-soft">–</span> },
              { title: t("supplierBill"), cell: (row) => <bdi dir="ltr">{row.supplierBill}</bdi>, wideOnly: true },
              {
                title: t("total"),
                number: true,
                cell: (row) => (
                  <span className="inline-flex items-center gap-2">
                    {row.cancelledAt && <Badge tone="bad">{tCommon("cancelled")}</Badge>}
                    <Money paisa={row.grandTotal} className="font-medium" />
                  </span>
                ),
              },
              { title: t("paid"), number: true, cell: (row) => <Money paisa={row.paid} /> },
            ]}
            footer={[
              tCommon("total"),
              null,
              null,
              null,
              <Money key="total" paisa={good.reduce((sum, row) => sum + row.grandTotal, 0)} />,
              <Money key="paid" paisa={good.reduce((sum, row) => sum + row.paid, 0)} />,
            ]}
          />
        )}
      </Panel>
    </>
  );
}
