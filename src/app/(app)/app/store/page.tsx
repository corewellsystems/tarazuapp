import { getTranslations } from "next-intl/server";
import { LinkButton } from "@/components/ui/button";
import { Empty, Panel } from "@/components/ui/layout";
import { pageContext } from "@/server/page";
import { listMethods } from "@/server/services/payments";
import { getStore, listOrders } from "@/server/services/store";
import { OrderCard } from "./order-card";

export default async function StoreOrdersPage() {
  const context = await pageContext("store.manage", "store");
  const t = await getTranslations("Store");
  const store = await getStore(context);
  if (!store) {
    return (
      <Panel>
        <Empty text={t("start")}>
          {!context.isReadOnly && (
            <LinkButton href="/app/store/settings" look="main">
              {t("startButton")}
            </LinkButton>
          )}
        </Empty>
      </Panel>
    );
  }

  const [orders, methods] = await Promise.all([listOrders(context), listMethods(context)]);
  const isFinished = (status: string) => status === "delivered" || status === "cancelled";
  const open = orders.filter((order) => !isFinished(order.status));
  const finished = orders.filter((order) => isFinished(order.status));
  const cards = (list: typeof orders) => (
    <ul className="grid gap-4 lg:grid-cols-2">
      {list.map((order) => (
        <OrderCard key={order.id} order={order} methods={methods} slug={store.slug} shopName={store.name} isReadOnly={context.isReadOnly} />
      ))}
    </ul>
  );

  return (
    <div className="space-y-7">
      {open.length > 0 ? (
        cards(open)
      ) : (
        <Panel>
          <Empty text={t("ordersEmpty")} />
        </Panel>
      )}
      {finished.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-semibold">{t("finished")}</h2>
          {cards(finished)}
        </section>
      )}
    </div>
  );
}
