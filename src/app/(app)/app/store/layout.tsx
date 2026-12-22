import { getTranslations } from "next-intl/server";
import { Tabs } from "@/components/app/tabs";
import { PageHeader } from "@/components/ui/layout";
import { pageContext } from "@/server/page";
import { getStore } from "@/server/services/store";
import { StoreLinks } from "./store-links";

export default async function StoreLayout({ children }: LayoutProps<"/app/store">) {
  const context = await pageContext("store.manage", "store");
  const store = await getStore(context);
  const t = await getTranslations("Store");
  return (
    <>
      <PageHeader title={t("title")} text={store && (store.isOpen ? t("isOpenNow") : t("isClosedNow"))}>
        {store?.isOpen && <StoreLinks slug={store.slug} name={store.name} />}
      </PageHeader>
      {store && (
        <Tabs
          label={t("title")}
          tabs={[
            { href: "/app/store", text: t("orders") },
            { href: "/app/store/items", text: t("items") },
            { href: "/app/store/settings", text: t("settings") },
          ]}
        />
      )}
      {children}
    </>
  );
}
