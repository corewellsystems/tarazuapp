"use client";

import { PlusIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { Money } from "@/components/ui/money";
import type { PublicItem } from "@/server/services/store";
import { Stepper } from "./stepper";
import { useItemName } from "./use-basket";

type ItemCardProps = {
  item: PublicItem;
  picture: string | null;
  /** Room for a square picture. A shop without pictures gets shorter cards. */
  isTall: boolean;
  showCategory: boolean;
  count: number;
  onChange: (count: number) => void;
};

const fewLeft = 5;

/** One item. Pressing the picture or name opens it larger, with everything the shop wrote. */
export function ItemCard({ item, picture, isTall, showCategory, count, onChange }: ItemCardProps) {
  const t = useTranslations("Shopfront");
  const name = useItemName()(item);
  const [isOpen, setOpen] = useState(false);
  const left = item.available === null ? null : Math.floor(item.available / 1000);
  const isSoldOut = left === 0;

  const buy = isSoldOut ? (
    <p className="flex min-h-11 items-center justify-center rounded-xl bg-canvas font-medium text-soft">{t("soldOut")}</p>
  ) : count === 0 ? (
    <button
      type="button"
      aria-label={t("addItem", { item: name })}
      onClick={() => onChange(1)}
      className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-(--shop) bg-(--shop-tint) font-semibold text-(--shop) transition-colors hover:bg-(--shop) hover:text-white"
    >
      <PlusIcon size={18} weight="bold" />
      {t("add")}
    </button>
  ) : (
    <Stepper item={item} name={name} count={count} onChange={onChange} />
  );
  const note = left !== null && left > 0 && left <= fewLeft && (
    <span className="absolute start-2.5 top-2.5 rounded-lg cream-box px-2 py-0.5 text-sm font-semibold">{t("onlyLeft", { count: left })}</span>
  );

  return (
    <li className={`flex flex-col overflow-hidden rounded-2xl border bg-surface shadow-card transition-colors ${count > 0 ? "border-(--shop)" : "border-line hover:border-line-strong"}`}>
      <button type="button" aria-label={t("details", { item: name })} onClick={() => setOpen(true)} className="group relative block w-full overflow-hidden">
        <ItemPicture name={name} picture={picture} isFaded={isSoldOut} shape={isTall ? "aspect-square" : "aspect-2/1"} />
        {note}
      </button>
      <div className="flex flex-1 flex-col p-3 sm:p-3.5">
        {showCategory && item.category && <p className="truncate text-xs text-soft">{item.category}</p>}
        <p className="line-clamp-2 leading-snug font-medium rtl:leading-loose">{name}</p>
        {item.text && <p className="mt-0.5 line-clamp-1 text-sm text-soft">{item.text}</p>}
        <div className="mt-auto pt-1.5">
          <Price item={item} />
        </div>
        <div className="mt-2.5">{buy}</div>
      </div>

      <Dialog open={isOpen} onClose={() => setOpen(false)} title={name}>
        <div className="relative overflow-hidden rounded-2xl">
          <ItemPicture name={name} picture={picture} isFaded={isSoldOut} shape={picture ? "h-72" : "h-40"} isLarge />
          {note}
        </div>
        {item.category && <p className="mt-4 text-sm text-soft">{item.category}</p>}
        <div className="mt-1 text-xl">
          <Price item={item} />
        </div>
        {item.text && <p className="mt-2 whitespace-pre-line">{item.text}</p>}
        <div className="mt-5">{buy}</div>
      </Dialog>
    </li>
  );
}

function Price({ item }: { item: PublicItem }) {
  const tItems = useTranslations("Items");
  return (
    <p>
      <Money paisa={item.price} className="text-lg font-bold" /> <span className="text-sm text-soft">/ {tItems(`short_${item.unit}`)}</span>
    </p>
  );
}

type ItemPictureProps = { name: string; picture: string | null; isFaded: boolean; shape: string; isLarge?: boolean };

function ItemPicture({ name, picture, isFaded, shape, isLarge = false }: ItemPictureProps) {
  const look = `w-full ${shape} ${isFaded ? "opacity-45 grayscale" : ""}`;
  return picture ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={picture} alt="" loading="lazy" className={`bg-white ${isLarge ? "object-contain" : "object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"} ${look}`} />
  ) : (
    <span aria-hidden className={`grid place-items-center bg-(--shop-tint) text-3xl font-bold text-(--shop) ${look}`}>
      {name.slice(0, 1)}
    </span>
  );
}
