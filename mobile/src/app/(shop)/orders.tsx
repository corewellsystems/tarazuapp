import { useRouter } from "expo-router";
import { useTranslations } from "use-intl";
import type { Method } from "@/logic/save-bill";
import { isFinished } from "@/logic/orders";
import type { OrderRow } from "@/server/services/store";
import { useNewOrders } from "~/lib/new-orders";
import { useShop } from "~/lib/session";
import { useLoad } from "~/lib/use-load";
import { OrderCard } from "~/screens/order-card";
import { IconButton } from "~/ui/button";
import { GearSixIcon } from "~/ui/icons";
import { Empty, LoadState, Page, Panel, TopBar } from "~/ui/layout";
import { T } from "~/ui/text";

/** What was ordered on the shop's website. Open orders come first. */
export default function OrdersScreen() {
  const t = useTranslations("Store");
  const router = useRouter();
  const shop = useShop();
  const orders = useLoad<OrderRow[]>("/api/v1/store/orders");
  // Null when the shop has not made its online store yet.
  const store = useLoad<{ name: string; slug: string } | null>("/api/v1/store");
  const { data: methods } = useLoad<Method[]>("/api/v1/methods");
  const { refresh } = useNewOrders();

  const rows = orders.data ?? [];
  const reload = () => {
    void orders.reload();
    void refresh();
  };
  const settings = () => router.push({ pathname: "/page", params: { path: "/app/store/settings" } });
  const cards = (list: OrderRow[]) => list.map((order) => <OrderCard key={order.id} order={order} methods={methods ?? []} shop={store.data} isReadOnly={shop.isReadOnly} onChanged={reload} />);
  const finished = rows.filter(isFinished);
  const open = rows.filter((order) => !isFinished(order));

  return (
    <>
      <TopBar title={t("title")} actions={<IconButton label={t("settings")} icon={GearSixIcon} onPress={settings} />} />
      <Page onRefresh={reload} isLoading={orders.isLoading}>
        <LoadState data={orders.data} error={orders.error} reload={reload} />
        {store.isFresh && !store.data ? (
          <Panel>
            <Empty text={t("start")} button={shop.isReadOnly ? undefined : t("startButton")} onPress={settings} />
          </Panel>
        ) : (
          orders.data &&
          open.length === 0 && (
            <Panel>
              <Empty text={t("ordersEmpty")} />
            </Panel>
          )
        )}
        {cards(open)}
        {finished.length > 0 && (
          <T size={18} weight="semibold">
            {t("finished")}
          </T>
        )}
        {cards(finished)}
      </Page>
    </>
  );
}
