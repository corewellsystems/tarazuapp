import { getTranslations } from "next-intl/server";
import { Quantity } from "@/components/app/quantity";
import { LinkButton } from "@/components/ui/button";
import { Badge, Empty, Figure, PageHeader, Panel, Table } from "@/components/ui/layout";
import { Money } from "@/components/ui/money";
import { pictureUrl } from "@/lib/picture-url";
import { When } from "@/components/ui/when";
import type { items as itemTexts } from "@/messages/items";
import { can } from "@/server/auth/context";
import { isInApp } from "@/server/in-app";
import { pageContext } from "@/server/page";
import { getItem } from "@/server/services/items";
import { AdjustButton } from "./adjust-button";
import { LabelButton } from "./label-button";

/** Where a stock movement can be opened. */
const documentPages: Record<string, string> = { sale: "/app/sales", purchase: "/app/purchases" };

export default async function ItemPage({ params }: PageProps<"/app/items/[id]">) {
  const context = await pageContext("items.view");
  const { id } = await params;
  const item = await getItem(context, id);
  const t = await getTranslations("Items");
  const tCommon = await getTranslations("Common");
  const total = item.stock.reduce((sum, one) => sum + one.quantity, 0);
  const canEdit = can(context, "items.edit");

  return (
    <>
      <PageHeader title={item.name} text={[item.nameUr, item.category, item.brand].filter(Boolean).join(" · ")}>
        {item.barcodes[0] && <LabelButton name={item.name} price={item.salePrice} code={item.barcodes[0]} onlySheets={await isInApp()} />}
        {canEdit && !item.parentId && <LinkButton href={`/app/items/new?of=${item.id}`}>{t("addVariant")}</LinkButton>}
        {canEdit && <LinkButton href={`/app/items/${item.id}/edit`}>{tCommon("edit")}</LinkButton>}
        {can(context, "stock.adjust") && item.tracksStock && (
          <AdjustButton itemId={item.id} stock={item.stock.find((one) => one.branchId === context.branch.id)?.quantity ?? 0} />
        )}
      </PageHeader>

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Figure label={t("stock")} tone={item.tracksStock && total <= item.lowStockAt ? "bad" : undefined}>
          {item.tracksStock ? <Quantity value={total} unit={item.unit} /> : "–"}
        </Figure>
        <Figure label={t("salePrice")}>
          <Money paisa={item.salePrice} />
        </Figure>
        {item.value !== null && (
          <Figure label={t("value")}>
            <Money paisa={item.value} />
          </Figure>
        )}
        {item.imageKey && (
          // The picture is private, so it comes through our own API and not next/image.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={pictureUrl(item.imageKey)} alt="" className="h-24 w-24 rounded-2xl border border-line object-cover" />
        )}
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[1fr_20rem]">
        <Panel title={t("history")}>
          {item.movements.length === 0 ? (
            <Empty text={t("noHistory")} />
          ) : (
            <Table
              rows={item.movements}
              rowKey={(row) => `${row.documentId}-${row.quantity}-${row.branch}`}
              columns={[
                { title: tCommon("date"), cell: (row) => <When at={row.at} time /> },
                {
                  title: t("item"),
                  cell: (row) => {
                    const text = row.kind === "adjustment" ? t(`reason_${row.detail}` as keyof typeof itemTexts) : t(`move_${row.kind}` as keyof typeof itemTexts);
                    const page = documentPages[row.kind];
                    return page ? (
                      <a href={`${page}/${row.documentId}`} className="underline underline-offset-4">
                        {text}
                      </a>
                    ) : (
                      text
                    );
                  },
                },
                { title: tCommon("branch"), cell: (row) => row.branch, wideOnly: true },
                {
                  title: t("change"),
                  number: true,
                  cell: (row) => (
                    <span className={row.quantity < 0 ? "text-owed" : "text-paid"}>
                      <Quantity value={row.quantity} unit={item.unit} signed />
                    </span>
                  ),
                },
                { title: t("after"), number: true, cell: (row) => <Quantity value={row.after} unit={item.unit} /> },
              ]}
            />
          )}
        </Panel>

        <div className="space-y-5">
          {item.stock.length > 1 && (
            <Panel title={t("branches")}>
              <ul className="divide-y divide-line">
                {item.stock.map((one) => (
                  <li key={one.branchId} className="flex justify-between px-5 py-3">
                    {one.branch}
                    <Quantity value={one.quantity} unit={item.unit} />
                  </li>
                ))}
              </ul>
            </Panel>
          )}
          {item.packs.length > 0 && (
            <Panel title={t("packs")}>
              <ul className="divide-y divide-line">
                {item.packs.map((pack) => (
                  <li key={pack.id} className="flex items-center justify-between gap-3 px-5 py-3">
                    <span>
                      {pack.name} <Badge><Quantity value={pack.size} unit={item.unit} /></Badge>
                    </span>
                    <Money paisa={pack.salePrice} />
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </div>
      </div>
    </>
  );
}
