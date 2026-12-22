import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/ui/layout";
import { pageContext } from "@/server/page";
import { getCatalog } from "@/server/services/items";
import { TransferForm } from "./transfer-form";

export default async function NewTransferPage() {
  const context = await pageContext("stock.transfer", "transfers");
  if (context.branches.length < 2) redirect("/app/transfers");
  const items = await getCatalog(context);
  const t = await getTranslations("Transfer");
  return (
    <>
      <PageHeader title={t("add")} />
      <TransferForm items={items.filter((item) => item.tracksStock)} />
    </>
  );
}
