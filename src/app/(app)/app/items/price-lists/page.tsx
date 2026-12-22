import { getTranslations } from "next-intl/server";
import { LinkButton } from "@/components/ui/button";
import { Empty, PageHeader, Panel } from "@/components/ui/layout";
import { pageContext } from "@/server/page";
import { getListPrices, listPriceLists } from "@/server/services/items";
import { AddPriceList, PriceTable } from "./price-table";

export default async function PriceListsPage({ searchParams }: PageProps<"/app/items/price-lists">) {
  const context = await pageContext("items.edit", "price_lists");
  const t = await getTranslations("Items");
  const lists = await listPriceLists(context);
  const { list } = await searchParams;
  const open = lists.find((one) => one.id === list) ?? lists[0];
  const prices = open ? await getListPrices(context, open.id) : null;

  return (
    <>
      <PageHeader title={t("priceLists")} text={t("priceListsText")}>
        <AddPriceList />
      </PageHeader>
      {open && prices ? (
        <>
          <div className="mb-4 flex flex-wrap gap-2">
            {lists.map((one) => (
              <LinkButton key={one.id} size="small" look={one.id === open.id ? "dark" : "second"} href={`/app/items/price-lists?list=${one.id}`}>
                {one.name}
              </LinkButton>
            ))}
          </div>
          <PriceTable key={open.id} listId={open.id} rows={prices.rows} />
        </>
      ) : (
        <Panel>
          <Empty text={t("priceListsText")} />
        </Panel>
      )}
    </>
  );
}
