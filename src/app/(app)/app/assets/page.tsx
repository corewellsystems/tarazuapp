import { getTranslations } from "next-intl/server";
import { Badge, Empty, Figure, PageHeader, Panel, Table } from "@/components/ui/layout";
import { Money } from "@/components/ui/money";
import { When } from "@/components/ui/when";
import { pageContext } from "@/server/page";
import { listAssets } from "@/server/services/assets";
import { listMethods } from "@/server/services/payments";
import { formatMoney } from "@/shared/money";
import { AddAsset, AssetActions } from "./asset-actions";

export default async function AssetsPage() {
  const context = await pageContext("assets.manage", "assets");
  const [assets, methods] = await Promise.all([listAssets(context), listMethods(context)]);
  const t = await getTranslations("Assets");
  const owned = assets.filter((asset) => !asset.disposedOn);

  return (
    <>
      <PageHeader title={t("title")} text={t("text")}>
        {!context.isReadOnly && <AddAsset methods={methods} />}
      </PageHeader>

      {assets.length > 0 && (
        <div className="mb-5 grid max-w-2xl grid-cols-2 gap-3">
          <Figure label={t("totalValue")}>
            <Money paisa={owned.reduce((sum, asset) => sum + asset.value, 0)} />
          </Figure>
          <Figure label={t("totalCost")}>
            <Money paisa={owned.reduce((sum, asset) => sum + asset.cost, 0)} />
          </Figure>
        </div>
      )}

      <Panel>
        {assets.length === 0 ? (
          <Empty text={t("empty")} />
        ) : (
          <Table
            rows={assets}
            rowKey={(asset) => asset.id}
            columns={[
              {
                title: t("name"),
                cell: (asset) => (
                  <>
                    <span className="font-semibold">{asset.name}</span>
                    <span className="block text-sm text-soft">
                      <When at={asset.boughtOn} />
                    </span>
                  </>
                ),
              },
              { title: t("cost"), number: true, wideOnly: true, cell: (asset) => <Money paisa={asset.cost} /> },
              { title: t("lost"), number: true, wideOnly: true, cell: (asset) => <Money paisa={asset.lost} /> },
              {
                title: t("value"),
                number: true,
                cell: (asset) =>
                  asset.disposedOn ? (
                    <Badge>{asset.disposedFor ? t("wasSold", { amount: formatMoney(asset.disposedFor) }) : t("wasRemoved")}</Badge>
                  ) : (
                    <Money paisa={asset.value} className="font-semibold" />
                  ),
              },
              { title: "", cell: (asset) => !asset.disposedOn && !context.isReadOnly && <AssetActions id={asset.id} methods={methods} /> },
            ]}
          />
        )}
      </Panel>
    </>
  );
}
