import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/ui/layout";
import { pageContext } from "@/server/page";
import { getCatalog, listPriceLists } from "@/server/services/items";
import { listParties } from "@/server/services/parties";
import { listMethods } from "@/server/services/payments";
import { PurchaseForm } from "./purchase-form";

export default async function NewPurchasePage() {
  const context = await pageContext("purchases.manage");
  const [items, suppliers, methods, priceLists] = await Promise.all([
    getCatalog(context),
    listParties(context, "supplier"),
    listMethods(context),
    listPriceLists(context),
  ]);
  const t = await getTranslations("Purchase");
  return (
    <>
      <PageHeader title={t("add")} />
      <PurchaseForm items={items} suppliers={suppliers.filter((one) => one.active)} methods={methods} priceLists={priceLists} />
    </>
  );
}
