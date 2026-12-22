import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/ui/layout";
import { pageContext } from "@/server/page";
import { getItem, listCategories } from "@/server/services/items";
import { ItemForm } from "../../item-form";

export default async function EditItemPage({ params }: PageProps<"/app/items/[id]/edit">) {
  const context = await pageContext("items.edit");
  const { id } = await params;
  const [item, categories] = await Promise.all([getItem(context, id), listCategories(context)]);
  const t = await getTranslations("Items");
  return (
    <>
      <PageHeader title={t("editItem")} text={item.name} />
      <ItemForm categories={categories} saved={item} />
    </>
  );
}
