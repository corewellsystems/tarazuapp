import { getTranslations } from "next-intl/server";
import { SearchBox } from "@/components/app/filters";
import { Badge, Empty, Figure, PageHeader, Panel, Table } from "@/components/ui/layout";
import { When } from "@/components/ui/when";
import { planNames } from "@/lib/plan-name";
import { adminPage } from "@/server/platform/context";
import { getPlatformNumbers, listBusinesses } from "@/server/platform/services";
import { BusinessActions } from "./business-actions";


export default async function BusinessesPage({ searchParams }: PageProps<"/admin/businesses">) {
  await adminPage();
  const { search } = await searchParams;
  const [numbers, rows] = await Promise.all([getPlatformNumbers(), listBusinesses(typeof search === "string" ? search.slice(0, 100) : "")]);
  const t = await getTranslations("Platform");
  const tSettings = await getTranslations("Settings");

  const isLive = (endsAt: string | null) => endsAt !== null && new Date(endsAt) > new Date();

  return (
    <>
      <PageHeader title={t("businesses")} />
      <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <Figure label={t("allShops")}>{numbers.businesses}</Figure>
        <Figure label={t("newThisMonth")}>{numbers.newThisMonth}</Figure>
        <Figure label={t("onTrial")}>{numbers.onTrial}</Figure>
        <Figure label={t("paying")}>{numbers.paying}</Figure>
        <Figure label={t("ended")}>{numbers.ended}</Figure>
        <Figure label={t("waiting")} tone={numbers.waiting ? "bad" : undefined}>
          {numbers.waiting}
        </Figure>
      </div>
      <div className="mb-4 flex">
        <SearchBox label={t("find")} />
      </div>
      <Panel>
        {rows.length === 0 ? (
          <Empty text={t("noShops")} />
        ) : (
          <Table
            rows={rows}
            rowKey={(row) => row.id}
            columns={[
              {
                title: t("shop"),
                cell: (row) => (
                  <>
                    <span className="font-semibold">{row.name}</span> {row.suspended && <Badge tone="bad">{t("suspended")}</Badge>} {row.closed && <Badge tone="bad">{t("closed")}</Badge>}
                    <span className="block text-sm text-soft">
                      {row.city}, <bdi dir="ltr">{row.phone}</bdi>
                    </span>
                  </>
                ),
              },
              {
                title: t("owner"),
                wideOnly: true,
                cell: (row) => (
                  <>
                    {row.owner}
                    <bdi dir="ltr" className="block text-sm text-soft">
                      {row.email}
                    </bdi>
                  </>
                ),
              },
              {
                title: t("plan"),
                cell: (row) =>
                  row.plan && (
                    <span className="inline-flex flex-wrap gap-1.5">
                      <Badge tone={isLive(row.endsAt) ? (row.planKind === "paid" ? "good" : "warn") : "bad"}>
                        {tSettings(planNames[row.plan])}, {row.planKind && t(`kind_${row.planKind}`)}
                      </Badge>
                    </span>
                  ),
              },
              {
                title: t("until"),
                cell: (row) => (
                  <>
                    {row.endsAt && <When at={row.endsAt} />}
                    {isLive(row.appEndsAt) && (
                      <span className="block text-sm text-soft">
                        {t("appUntil")} <When at={row.appEndsAt!} />
                      </span>
                    )}
                  </>
                ),
              },
              { title: t("lastSeen"), wideOnly: true, cell: (row) => row.lastSeenAt && <When at={row.lastSeenAt} /> },
              { title: "", cell: (row) => <BusinessActions business={row} /> },
            ]}
          />
        )}
      </Panel>
    </>
  );
}
