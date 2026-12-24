"use client";

import { MagnifyingGlassIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import type { CatalogItem } from "@/server/services/items";
import { Quantity } from "./quantity";

type ItemSearchProps = { label: string; items: CatalogItem[]; onPick: (item: CatalogItem, packId: string | null) => void };

const most = 8;

/** One box to scan a barcode or type a name. Arrow keys and Enter work, so hands stay on the keyboard. */
export function ItemSearch({ label, items, onPick }: ItemSearchProps) {
  const t = useTranslations("Common");
  const listId = useId();
  const [text, setText] = useState("");
  const [active, setActive] = useState(0);

  const search = text.trim().toLowerCase();
  const found = search
    ? items.filter((item) => item.name.toLowerCase().includes(search) || item.nameUr?.includes(search) || item.barcodes.some((code) => code === search)).slice(0, most)
    : [];

  function pick(item: CatalogItem, packId: string | null = null) {
    onPick(item, packId);
    setText("");
    setActive(0);
  }

  function enter() {
    const code = text.trim();
    for (const item of items) {
      if (item.barcodes.includes(code)) return pick(item);
      const pack = item.packs.find((one) => one.barcode === code);
      if (pack) return pick(item, pack.id);
    }
    const item = found[active];
    if (item) pick(item);
  }

  return (
    <div className="relative">
      <MagnifyingGlassIcon size={22} className="pointer-events-none absolute start-3.5 top-3.5 text-soft" />
      <input
        role="combobox"
        aria-expanded={found.length > 0}
        aria-controls={listId}
        aria-activedescendant={found.length ? `${listId}-${active}` : undefined}
        aria-label={label}
        placeholder={label}
        autoFocus
        value={text}
        onChange={(event) => {
          // On a phone the keyboard would cover the list below the box.
          if (!text && window.matchMedia("(pointer: coarse)").matches) event.target.scrollIntoView({ behavior: "smooth" });
          setText(event.target.value);
          setActive(0);
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            enter();
          } else if (event.key === "ArrowDown") {
            event.preventDefault();
            setActive(Math.min(active + 1, found.length - 1));
          } else if (event.key === "ArrowUp") {
            event.preventDefault();
            setActive(Math.max(active - 1, 0));
          } else if (event.key === "Escape") setText("");
        }}
        className="min-h-13 w-full scroll-mt-20 rounded-2xl border-2 border-ink bg-surface ps-11 pe-4 placeholder:text-soft"
      />
      {search && (
        <ul id={listId} role="listbox" aria-label={label} className="absolute inset-x-0 top-full z-20 mt-1.5 overflow-hidden rounded-2xl border border-line bg-surface shadow-raised">
          {found.map((item, index) => (
            <li
              key={item.id}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === active}
              onMouseEnter={() => setActive(index)}
              onClick={() => pick(item)}
              className={`flex min-h-12 cursor-pointer items-center justify-between gap-4 px-4 py-2 ${index === active ? "bg-cream-fade" : ""}`}
            >
              <span className="font-medium">{item.name}</span>
              {item.tracksStock && <Quantity value={item.stock} unit={item.unit} />}
            </li>
          ))}
          {found.length === 0 && <li className="px-4 py-4 text-soft">{t("nothingFound")}</li>}
        </ul>
      )}
    </div>
  );
}
