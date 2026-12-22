import { CheckIcon, WhatsappLogoIcon } from "@phosphor-icons/react/ssr";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Panel } from "@/components/ui/layout";
import { When } from "@/components/ui/when";
import { whatsappLink } from "@/lib/whatsapp";
import { openStore, orderByLink, type PublicOrder } from "@/server/services/store";
import { signedInCustomer } from "@/server/services/store-customers";
import { OrderBadge } from "../order-badge";
import { ShopPage } from "../shop-page";
import { KeepFresh } from "./keep-fresh";
import { OrderAgain } from "./order-again";
import { OrderLines } from "./order-lines";

/** The link is private, so search engines and other sites must not learn it. */
export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("Shopfront"))("myOrders"), robots: { index: false }, referrer: "no-referrer" };
}

/** Where one order is now. Anyone with its link can see it, without a login. */
export default async function OrderPage({ params }: PageProps<"/shop/[slug]/orders/[id]">) {
  const { slug, id } = await params;
  const [store, order, customer, t] = await Promise.all([openStore(slug), orderByLink(slug, id), signedInCustomer(slug), getTranslations("Shopfront")]);
  if (!store || !order) notFound();
  const isFinished = order.status === "delivered" || order.status === "cancelled";

  return (
    <ShopPage store={store} customerName={customer?.name ?? null}>
      {!isFinished && <KeepFresh />}
      <Panel className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold">{t("order", { number: order.serial })}</h1>
            <p className="text-sm text-soft">
              <When at={order.placedAt} time />
            </p>
          </div>
          <OrderBadge status={order.status} />
        </div>
        {order.status === "cancelled" ? <p className="mt-4 rounded-xl bg-owed-tint px-4 py-2.5 text-owed">{t("cancelledText")}</p> : <Steps order={order} />}
        <OrderLines order={order} roundTo={store.roundTo} />
        <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
          <a
            href={whatsappLink(store.whatsapp, t("messageText", { number: order.serial }))}
            target="_blank"
            rel="noopener"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-(--shop) px-4 font-semibold text-white"
          >
            <WhatsappLogoIcon size={22} />
            {t("messageShop")}
          </a>
          <OrderAgain slug={slug} lines={order.lines} />
        </div>
        {!isFinished && !customer && <p className="mt-4 text-center text-sm text-soft">{t("keepLink")}</p>}
      </Panel>
    </ShopPage>
  );
}

async function Steps({ order }: { order: PublicOrder }) {
  const t = await getTranslations("Shopfront");
  const steps = [
    { name: "new", at: order.placedAt },
    { name: "confirmed", at: order.confirmedAt },
    { name: "sent", at: order.sentAt },
    { name: "delivered", at: order.deliveredAt },
  ] as const;
  return (
    <ol className="mt-5">
      {steps.map((step, index) => {
        const isLast = index === steps.length - 1;
        return (
          <li key={step.name} aria-current={order.status === step.name ? "step" : undefined} className="relative flex gap-3 pb-5 last:pb-1">
            {!isLast && <span aria-hidden className={`absolute start-[0.8125rem] top-7 bottom-0 w-0.5 ${steps[index + 1]!.at ? "bg-(--shop)" : "bg-line"}`} />}
            <span aria-hidden className={`grid h-7 w-7 shrink-0 place-items-center rounded-full ${step.at ? "bg-(--shop) text-white" : "border-2 border-line-strong bg-surface"}`}>
              {step.at && <CheckIcon size={16} weight="bold" />}
            </span>
            <span className={step.at ? "font-semibold" : "text-soft"}>
              {t(`step_${step.name}`)}
              {step.at && (
                <span className="block text-sm font-normal text-soft">
                  <When at={step.at} time />
                </span>
              )}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
