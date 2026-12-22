import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Empty, Panel } from "@/components/ui/layout";
import { Money } from "@/components/ui/money";
import { When } from "@/components/ui/when";
import { customerOrders, openStore } from "@/server/services/store";
import { signedInCustomer } from "@/server/services/store-customers";
import { CustomerLogin } from "../customer-login";
import { CustomerSignOut } from "./sign-out";
import { OrderBadge } from "./order-badge";
import { orderBill } from "./order-bill";
import { ShopPage } from "./shop-page";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("Shopfront"))("myOrders"), robots: { index: false } };
}

/** Everything this customer ordered from this shop. */
export default async function MyOrdersPage({ params }: PageProps<"/shop/[slug]/orders">) {
  const { slug } = await params;
  const [store, customer, t] = await Promise.all([openStore(slug), signedInCustomer(slug), getTranslations("Shopfront")]);
  if (!store) notFound();

  if (!customer) {
    return (
      <ShopPage store={store} customerName={null}>
        <Panel className="p-5">
          <h1 className="text-xl font-semibold">{t("myOrders")}</h1>
          <p className="mb-4 text-soft">{t("loginText", { shop: store.name })}</p>
          <CustomerLogin slug={slug} whatsapp={store.whatsapp} />
        </Panel>
      </ShopPage>
    );
  }

  const orders = await customerOrders(slug, customer.id);
  return (
    <ShopPage store={store} customerName={customer.name}>
      <div className="mb-4 flex items-center justify-between gap-4">
        <h1 className="text-xl font-semibold">{t("hello", { name: customer.name })}</h1>
        <CustomerSignOut slug={slug} />
      </div>
      {orders.length === 0 ? (
        <Panel>
          <Empty text={t("ordersEmpty")} />
        </Panel>
      ) : (
        <ul className="space-y-3">
          {orders.map((order) => (
            <li key={order.id}>
              <Link href={`/shop/${slug}/orders/${order.id}`} className="block rounded-2xl border border-line bg-surface p-4 shadow-card hover:border-ink">
                <span className="flex items-center justify-between gap-3">
                  <span className="font-semibold">{t("order", { number: order.serial })}</span>
                  <OrderBadge status={order.status} />
                </span>
                <span className="mt-1 flex items-baseline justify-between gap-3 text-soft">
                  <span>
                    <When at={order.placedAt} /> · {t("itemCount", { count: order.lines.length })}
                  </span>
                  <Money paisa={orderBill(order, store.roundTo).grandTotal} className="font-bold text-ink" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </ShopPage>
  );
}
