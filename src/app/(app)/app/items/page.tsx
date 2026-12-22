import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { SearchBox, SelectFilter } from "@/components/app/filters";
import { Quantity } from "@/components/app/quantity";
import { LinkButton } from "@/components/ui/button";
import { Badge, Empty, PageHeader, Panel, Table, type Column } from "@/components/ui/layout";
import { Money } from "@/components/ui/money";
import { can } from "@/server/auth/context";
import { pageContext } from "@/server/page";
import { itemFilter, listCategories, listItems, type ItemRow } from "@/server/services/items";
import { planHas } from "@/shared/plans";

export default async function ItemsPage({ searchParams }: PageProps<"/app/items">) {
  const context = await pageContext("items.view");
  const filter = itemFilter.parse(await searchParams);
  const [rows, categories] = await Promise.all([listItems(context, filter), listCategories(context)]);
  const t = await getTranslations("Items");
  const tCommon = await getTranslations("Common");
  const canEdit = can(context, "items.edit");
  const seesCost = can(context, "cost.view");
  const isFiltered = Boolean(filter.search || filter.category) || filter.show !== "all";

  const columns: Column<ItemRow>[] = [
    {
      title: t("item"),
      cell: (row) => (
        <Link href={`/app/items/${row.id}`} className="font-medium underline-offset-4 hover:underline">
          {row.name}
          {row.nameUr && <span className="ms-2 text-soft">{row.nameUr}</span>}
        </Link>
      ),
    },
    { title: t("category"), cell: (row) => <span className="text-soft">{row.category}</span>, wideOnly: true },
    {
      title: t("stock"),
      number: true,
      cell: (row) =>
        row.tracksStock ? (
          <span className="inline-flex items-center gap-2">
            {row.stock <= row.lowStockAt && <Badge tone="bad">{t("low")}</Badge>}
            <Quantity value={row.stock} unit={row.unit} />
          </span>
        ) : (
          "–"
        ),
    },
    { title: t("salePrice"), number: true, cell: (row) => <Money paisa={row.salePrice} /> },
    ...(seesCost
      ? [
          { title: t("lastCost"), number: true, wideOnly: true, cell: (row: ItemRow) => (row.lastCost === null ? "–" : <Money paisa={row.lastCost} />) },
          { title: t("value"), number: true, wideOnly: true, cell: (row: ItemRow) => <Money paisa={row.value ?? 0} /> },
        ]
      : []),
  ];

  return (
    <>
      <PageHeader title={t("title")} text={t("count", { count: rows.length })}>
        {canEdit && planHas(context.plan, "price_lists") && <LinkButton href="/app/items/price-lists">{t("priceLists")}</LinkButton>}
        {canEdit && <LinkButton href="/app/items/import">{t("import")}</LinkButton>}
        {canEdit && (
          <LinkButton look="main" href="/app/items/new">
            {t("add")}
          </LinkButton>
        )}
      </PageHeader>

      <div className="mb-4 flex flex-wrap gap-2.5">
        <SearchBox label={t("find")} />
        <SelectFilter
          label={t("category")}
          name="category"
          options={[{ value: "", label: t("allCategories") }, ...categories.map((name) => ({ value: name, label: name }))]}
        />
        <SelectFilter
          label={t("stock")}
          name="show"
          options={[
            { value: "", label: t("showAll") },
            { value: "low", label: t("showLow") },
            { value: "off", label: t("showOff") },
          ]}
        />
      </div>

      <Panel>
        {rows.length > 0 ? (
          <Table columns={columns} rows={rows} rowKey={(row) => row.id} />
        ) : isFiltered ? (
          <Empty text={tCommon("nothingFound")} />
        ) : (
          <Empty text={t("empty")}>
            {canEdit && (
              <LinkButton look="main" href="/app/items/new">
                {t("add")}
              </LinkButton>
            )}
          </Empty>
        )}
      </Panel>
    </>
  );
}
