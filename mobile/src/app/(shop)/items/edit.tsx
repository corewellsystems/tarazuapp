import { useLocalSearchParams } from "expo-router";
import { useTranslations } from "use-intl";
import type { getItem } from "@/server/services/items";
import { useLoad } from "~/lib/use-load";
import { ItemForm } from "~/screens/item-form";
import { LoadState, Page, TopBar } from "~/ui/layout";

type Item = Awaited<ReturnType<typeof getItem>>;

/** A new item, a change to one ("id"), or another size or colour of one ("of"). */
export default function EditItemScreen() {
  const { id, of } = useLocalSearchParams<{ id?: string; of?: string }>();
  const t = useTranslations("Items");
  const from = id ?? of;
  return (
    <>
      <TopBar title={t(id ? "editItem" : of ? "addVariant" : "add")} />
      {from ? <WithItem id={from} isChange={Boolean(id)} /> : <ItemForm />}
    </>
  );
}

function WithItem({ id, isChange }: { id: string; isChange: boolean }) {
  const { data: item, error, isFresh, reload } = useLoad<Item>(`/api/v1/items/${id}`);
  // Never starts from old numbers, because saving would put them back.
  if (!item || !isFresh) {
    return (
      <Page>
        <LoadState data={null} error={error} reload={reload} />
      </Page>
    );
  }
  return <ItemForm {...(isChange ? { saved: item } : { parent: { id: item.id, name: item.name, item } })} />;
}
