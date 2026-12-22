"use client";

import { MagnifyingGlassIcon, PlusIcon, ShoppingBagIcon, WhatsappLogoIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { LanguageSwitch } from "@/components/language-switch";
import { PoweredBy } from "@/components/powered-by";
import { Dialog } from "@/components/ui/dialog";
import { Money } from "@/components/ui/money";
import { whatsappLink } from "@/lib/whatsapp";
import type { PublicItem, PublicStore } from "@/server/services/store";
import { Basket } from "./basket";
import { Stepper } from "./stepper";
import { useBasket, useItemName } from "./use-basket";

/** The whole online store on one page: find, add to the basket, order. */
export function StoreFront({ store }: { store: PublicStore }) {
  const t = useTranslations("Shopfront");
  const basket = useBasket(store);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [isBasketOpen, setBasketOpen] = useState(false);

  const shopColour = { "--shop": store.colour } as React.CSSProperties;
  const picture = (which: string) => `/api/public/stores/${store.slug}/pictures/${which}`;
  const categories = [...new Set(store.items.flatMap((item) => (item.category ? [item.category] : [])))];
  const text = search.trim().toLowerCase();
  const found = store.items.filter(
    (item) => (category === null || item.category === category) && (!text || item.name.toLowerCase().includes(text) || item.nameUr?.includes(text)),
  );

  return (
    <div style={shopColour}>
      <header className="bg-(--shop) text-white">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 md:px-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {store.hasLogo && <img src={picture("logo")} alt="" className="h-12 w-12 rounded-xl bg-white object-contain" />}
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-xl font-semibold">{store.name}</h1>
            {store.tagline && <p className="truncate text-sm text-white/85">{store.tagline}</p>}
          </div>
          <div className="text-ink">
            <LanguageSwitch />
          </div>
        </div>
      </header>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {store.hasBanner && <img src={picture("banner")} alt="" className="mx-auto max-h-80 w-full max-w-6xl object-cover" />}

      <div className="mx-auto grid max-w-6xl items-start gap-6 px-4 py-5 md:px-6 lg:grid-cols-[1fr_21rem]">
        <main className="min-w-0">
          <div className="relative">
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
          {found.length === 0 ? (
            <p className="py-16 text-center text-lg text-soft">{store.items.length === 0 ? t("empty") : t("nothingFound")}</p>
          ) : (
            <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
              {found.map((item) => (
                <ItemCard key={item.id} item={item} picture={item.hasPicture ? picture(item.id) : null} count={basket.countOf(item.id)} onChange={(count) => basket.set(item.id, count)} />
              ))}
            </ul>
          )}
        </main>

        <aside className="sticky top-5 hidden rounded-2xl border border-line bg-surface p-5 shadow-card lg:block">
          <Basket store={store} basket={basket} />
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
        <Basket store={store} basket={basket} hideTitle />
      </Dialog>
    </div>
  );
}

type ItemCardProps = { item: PublicItem; picture: string | null; count: number; onChange: (count: number) => void };

function ItemCard({ item, picture, count, onChange }: ItemCardProps) {
  const t = useTranslations("Shopfront");
  const tItems = useTranslations("Items");
  const name = useItemName()(item);
  const isSoldOut = item.available !== null && item.available < 1000;

  return (
    <li className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
      {picture ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={picture} alt="" loading="lazy" className="aspect-square w-full object-cover" />
      ) : (
        <span aria-hidden className="grid aspect-square w-full place-items-center bg-canvas text-3xl font-semibold text-line-strong">
          {name.slice(0, 1)}
        </span>
      )}
      <div className="flex flex-1 flex-col p-3.5">
        <p className="font-semibold">{name}</p>
        {item.text && <p className="mt-0.5 line-clamp-2 text-sm text-soft">{item.text}</p>}
        <p className="mt-auto pt-2">
          <Money paisa={item.price} className="text-lg font-bold" /> <span className="text-sm text-soft">/ {tItems(`short_${item.unit}`)}</span>
        </p>
        <div className="mt-2.5">
          {isSoldOut ? (
            <p className="flex min-h-11 items-center justify-center rounded-xl bg-canvas font-medium text-soft">{t("soldOut")}</p>
          ) : count === 0 ? (
            <button
              type="button"
              aria-label={t("addItem", { item: name })}
              onClick={() => onChange(1)}
              className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-(--shop) font-semibold text-white"
            >
              <PlusIcon size={18} weight="bold" />
              {t("add")}
            </button>
          ) : (
            <Stepper item={item} name={name} count={count} onChange={onChange} />
          )}
        </div>
      </div>
    </li>
  );
}
