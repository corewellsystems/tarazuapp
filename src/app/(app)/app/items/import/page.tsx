import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/ui/layout";
import { pageContext } from "@/server/page";
import { ImportForm } from "./import-form";

export default async function ImportItemsPage() {
  await pageContext("items.edit");
  const t = await getTranslations("Items");
  return (
    <>
      <PageHeader title={t("import")} text={t("importText")} />
      <ImportForm />
    </>
  );
}
