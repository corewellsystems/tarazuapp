"use client";

import { MagnifyingGlassIcon, MoneyIcon, ShoppingBagIcon, TagIcon, TruckIcon, WhatsappLogoIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { PoweredBy } from "@/components/powered-by";
import { Dialog } from "@/components/ui/dialog";
import { Money } from "@/components/ui/money";
import { whatsappLink } from "@/lib/whatsapp";
import type { PublicItem, PublicStore } from "@/server/services/store";
import type { StoreCustomer } from "@/server/services/store-customers";
import { formatMoney } from "@/shared/money";
import { Basket } from "./basket";
import { ItemCard } from "./item-card";
import { ShopHeader } from "./shop-header";
import { useBasket } from "./use-basket";

type Sort = "shop" | "low" | "high";
/** About one row of cards. */
const fullShelf = 4;
const isSoldOut = (item: PublicItem) => item.available !== null && item.available < 1000;

/** The whole online store on one page: find, add to the basket, order. */
export function StoreFront({ store, customer }: { store: PublicStore; customer: StoreCustomer | null }) {
  const t = useTranslations("Shopfront");
  const basket = useBasket(store);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [sort, setSort] = useState<Sort>("shop");
  const [isBasketOpen, setBasketOpen] = useState(false);

  const shopColour = { "--shop": store.colour, "--shop-tint": `color-mix(in srgb, ${store.colour} 9%, white)` } as React.CSSProperties;
  const picture = (which: string) => `/api/public/stores/${store.slug}/pictures/${which}`;
  const categories = [...new Set(store.items.flatMap((item) => (item.category ? [item.category] : [])))];
  const text = search.trim().toLowerCase();
  const found = store.items
    .filter((item) => (category === null || item.category === category) && (!text || item.name.toLowerCase().includes(text) || item.nameUr?.includes(text)))
    // What can be bought comes first.
    .sort((a, b) => Number(isSoldOut(a)) - Number(isSoldOut(b)) || (sort === "low" ? a.price - b.price : sort === "high" ? b.price - a.price : 0));
  // A large shop is shown shelf by shelf. A few items, a search or a price order look better as one list.
  const isByShelf = category === null && !text && sort === "shop" && categories.length > 1 && store.items.length >= categories.length * fullShelf;
  const hasPictures = store.items.some((item) => item.hasPicture);
  const shelves = isByShelf
    ? [...categories, null].map((name) => ({ name: name ?? t("other"), items: found.filter((item) => item.category === name) })).filter((shelf) => shelf.items.length > 0)
    : [{ name: null, items: found }];

  return (
    <div style={shopColour}>
      <ShopHeader store={store} customerName={customer?.name ?? null} />
      <ShopFacts store={store} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {store.hasBanner && <img src={picture("banner")} alt="" className="mx-auto max-h-80 w-full max-w-6xl object-cover" />}

      <div className="mx-auto grid max-w-6xl items-start gap-6 px-4 pt-1 pb-5 md:px-6 lg:grid-cols-[1fr_21rem]">
        <main className="min-w-0">
          <div className="sticky top-0 z-10 -mx-4 bg-canvas px-4 py-3 md:mx-0 md:px-0">
            <div className="flex gap-2.5">
              <div className="relative min-w-0 flex-1">
                <MagnifyingGlassIcon size={22} className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-soft" />
                <input
                  type="search"
                  aria-label={t("search")}
                  placeholder={t("search")}
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  className="min-h-13 w-full rounded-2xl border border-line-strong bg-surface ps-11 pe-4 placeholder:text-soft"
                />
              </div>
              <select aria-label={t("sort")} value={sort} onChange={(event) => setSort(event.target.value as Sort)} className="min-h-13 w-32 rounded-2xl border border-line-strong bg-surface px-3 sm:w-48">
                {(["shop", "low", "high"] as const).map((one) => (
                  <option key={one} value={one}>
                    {t(`sort_${one}`)}
                  </option>
                ))}
              </select>
            </div>
            {categories.length > 1 && (
              <div className="-mx-4 mt-3 flex gap-2 slide-row px-4 md:mx-0 md:px-0">
                {[null, ...categories].map((name) => (
                  <button
                    key={name ?? ""}
                    type="button"
                    aria-pressed={category === name}
                    onClick={() => setCategory(name)}
                    className={`min-h-11 shrink-0 rounded-xl px-4 font-medium whitespace-nowrap ${category === name ? "bg-(--shop) text-white" : "border border-line bg-surface"}`}
                  >
                    {name ?? t("all")}
                  </button>
                ))}
              </div>
            )}
          </div>
          {found.length === 0 ? (
            <p className="py-16 text-center text-lg text-soft">{store.items.length === 0 ? t("empty") : t("nothingFound")}</p>
          ) : (
            shelves.map((shelf) => (
              <section key={shelf.name ?? ""} className="mb-7">
                {shelf.name && (
                  <h2 className="mt-2 text-lg font-semibold">
                    {shelf.name} <span className="text-sm font-normal text-soft">{shelf.items.length}</span>
                  </h2>
                )}
                <ul className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                  {shelf.items.map((item) => (
                    <ItemCard key={item.id} item={item} isTall={hasPictures} showCategory={shelf.name === null} picture={item.hasPicture ? picture(item.id) : null} count={basket.countOf(item)} onChange={(count) => basket.set(item.id, count)} />
                  ))}
                </ul>
              </section>
            ))
          )}
        </main>

        <aside className="sticky top-3 mt-3 hidden max-h-[calc(100dvh-1.5rem)] overflow-y-auto rounded-2xl border border-line bg-surface p-5 shadow-card lg:block">
          <Basket store={store} basket={basket} customer={customer} />
        </aside>
      </div>

      <footer className="border-t border-line bg-surface">
        <div className="mx-auto flex max-w-6xl flex-wrap items-start justify-between gap-6 px-4 pt-8 pb-28 md:px-6 lg:pb-8">
          <div className="max-w-xl">
            {store.about && (
              <>
                <h2 className="font-semibold">{t("about")}</h2>
                <p className="mt-1 whitespace-pre-line text-soft">{store.about}</p>
              </>
            )}
            <a href={whatsappLink(store.whatsapp, "")} className="mt-3 inline-flex min-h-11 items-center gap-2 font-medium underline-offset-4 hover:underline">
              <WhatsappLogoIcon size={22} />
              <bdi dir="ltr">{store.whatsapp}</bdi>
            </a>
          </div>
          <PoweredBy />
        </div>
      </footer>

      {basket.count > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface p-3 lg:hidden">
          <button type="button" onClick={() => setBasketOpen(true)} className="flex min-h-14 w-full items-center justify-between gap-4 rounded-xl bg-(--shop) px-5 text-lg font-semibold text-white">
            <span className="flex items-center gap-2">
              <ShoppingBagIcon size={22} />
              {t("openBasket")} ({basket.count})
            </span>
            <Money paisa={basket.bill.grandTotal} />
          </button>
        </div>
      )}
      <Dialog open={isBasketOpen} onClose={() => setBasketOpen(false)} title={t("basket")}>
        <Basket store={store} basket={basket} customer={customer} hideTitle />
      </Dialog>
    </div>
  );
}

/** What people ask before they order: delivery, the smallest order, and how to pay. */
function ShopFacts({ store }: { store: PublicStore }) {
  const t = useTranslations("Shopfront");
  const facts = [
    { icon: TruckIcon, text: store.deliveryFee === 0 ? t("deliveryFree") : t("deliveryInfo", { amount: formatMoney(store.deliveryFee) }) },
    ...(store.deliveryFee > 0 && store.freeDeliveryFrom !== null ? [{ icon: TagIcon, text: t("freeFrom", { amount: formatMoney(store.freeDeliveryFrom) }) }] : []),
    ...(store.minimumOrder > 0 ? [{ icon: ShoppingBagIcon, text: t("minimumInfo", { amount: formatMoney(store.minimumOrder) }) }] : []),
    { icon: MoneyIcon, text: t("cashInfo") },
  ];
  return (
    <div className="border-b border-line bg-surface">
      <ul className="mx-auto flex max-w-6xl gap-x-6 slide-row px-4 py-2.5 text-sm font-medium md:px-6">
        {facts.map((fact) => (
          <li key={fact.text} className="flex shrink-0 items-center gap-1.5 whitespace-nowrap">
            <fact.icon size={18} className="text-(--shop)" />
            {fact.text}
          </li>
        ))}
      </ul>
    </div>
  );
}
