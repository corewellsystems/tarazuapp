import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { Badge, Empty, PageHeader, Panel, Table } from "@/components/ui/layout";
import { LinkButton } from "@/components/ui/button";
import { When } from "@/components/ui/when";
import { pageContext } from "@/server/page";
import { listWorkers, listLoads, listOpenBookings } from "@/server/services/distribution";
import { WaitingOrders } from "./waiting-orders";

export default async function BookingsPage() {
  const context = await pageContext("distribution.manage", "distribution");
  const [orders, loads, workers] = await Promise.all([listOpenBookings(context), listLoads(context), listWorkers(context)]);
  const t = await getTranslations("Delivery");

  return (
    <>
      <PageHeader title={t("title")} text={t("text")}>
        {!context.isReadOnly && workers.length > 0 && (
          <LinkButton href="/app/bookings/new" look="main">
            {t("add")}
          </LinkButton>
        )}
      </PageHeader>

      {workers.length === 0 ? (
        <Panel>
          <Empty text={t("needWorker")}>
            <LinkButton href="/app/payroll" look="main">
              {t("openStaff")}
            </LinkButton>
          </Empty>
        </Panel>
      ) : (
        <div className="space-y-6">
          <WaitingOrders orders={orders} workers={workers} isReadOnly={context.isReadOnly} />
          <Panel title={t("trips")}>
            {loads.length === 0 ? (
              <Empty text={t("tripsEmpty")} />
            ) : (
              <Table
                rows={loads}
                rowKey={(load) => load.id}
                columns={[
                  {
                    title: t("loadForm", { number: "" }),
                    cell: (load) => (
                      <Link href={`/app/bookings/loads/${load.id}`} className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">
                        {load.serial}
                      </Link>
                    ),
                  },
                  { title: t("day"), cell: (load) => <When at={load.day} /> },
                  { title: t("salesman"), cell: (load) => load.salesman },
                  { title: t("vehicle"), wideOnly: true, cell: (load) => <bdi>{load.vehicle}</bdi> },
                  { title: t("stops"), cell: (load) => t("delivered", { done: load.delivered, all: load.orders }) },
                  { title: "", cell: (load) => (load.closedAt ? <Badge tone="good">{t("isClosed")}</Badge> : <Badge tone="warn">{t("isOut")}</Badge>) },
                ]}
              />
            )}
          </Panel>
        </div>
      )}
    </>
  );
}
