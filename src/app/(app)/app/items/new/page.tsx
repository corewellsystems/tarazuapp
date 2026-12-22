import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/ui/layout";
import { pageContext } from "@/server/page";
import { getItem, listCategories } from "@/server/services/items";
import { ItemForm } from "../item-form";

export default async function NewItemPage({ searchParams }: PageProps<"/app/items/new">) {
  const context = await pageContext("items.edit");
  const { of } = await searchParams;
  const [categories, parent] = await Promise.all([listCategories(context), typeof of === "string" ? getItem(context, of) : null]);
  const t = await getTranslations("Items");
  return (
    <>
      <PageHeader title={parent ? t("addVariant") : t("add")} />
      <ItemForm categories={categories} parent={parent ? { id: parent.id, name: parent.name, item: parent } : undefined} />
    </>
  );
}
