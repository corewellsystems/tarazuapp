"use client";

import { BarcodeIcon, CameraIcon, XIcon } from "@phosphor-icons/react";
import { useLocale, useTranslations } from "next-intl";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { Button, LinkButton } from "@/components/ui/button";
import { Empty } from "@/components/ui/layout";
import { Money } from "@/components/ui/money";
import { pictureUrl } from "@/lib/picture-url";
import type { CatalogItem } from "@/server/services/items";
import { formatQuantity } from "@/shared/money";
import { CameraScan } from "./camera-scan";

const pageSize = 60;

type ItemPickerProps = { items: CatalogItem[]; onPick: (item: CatalogItem, packId: string | null) => void };

/** Finds an item by barcode, name or tapping. Built so a scanner never needs the mouse. */
export function ItemPicker({ items, onPick }: ItemPickerProps) {
  const t = useTranslations("Sale");
  const tCommon = useTranslations("Common");
  const locale = useLocale();
  const box = useRef<HTMLInputElement>(null);
  const [text, setText] = useState("");
  const [category, setCategory] = useState("");
  const [shown, setShown] = useState(pageSize);
  const [isScanning, setScanning] = useState(false);
  const [missing, setMissing] = useState("");
  const search = useDeferredValue(text.trim().toLowerCase());

  const categories = useMemo(() => [...new Set(items.flatMap((item) => item.category ?? []))].sort(), [items]);

  /** Every barcode, so a scan is found at once however long the list is. */
  const byCode = useMemo(() => {
    const codes = new Map<string, { item: CatalogItem; packId: string | null }>();
    for (const item of items) {
      for (const code of item.barcodes) codes.set(code, { item, packId: null });
      for (const pack of item.packs) if (pack.barcode) codes.set(pack.barcode, { item, packId: pack.id });
    }
    return codes;
  }, [items]);

  const found = useMemo(
    () =>
      items.filter(
        (item) =>
          (!category || item.category === category) &&
          (!search || item.name.toLowerCase().includes(search) || item.nameUr?.includes(search) || item.barcodes.some((code) => code.includes(search))),
      ),
    [items, category, search],
  );

  // A scanner types like a keyboard. Wherever the focus is, its letters land in the box.
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "F2") {
        event.preventDefault();
        box.current?.focus();
        box.current?.select();
        return;
      }
      const target = event.target as HTMLElement;
      const isTyping = target.closest("input, textarea, select, dialog[open]");
      if (!isTyping && event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) box.current?.focus();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  function pick(item: CatalogItem, packId: string | null) {
    onPick(item, packId);
    setText("");
    setMissing("");
  }

  function enter(code: string) {
    const exact = byCode.get(code.trim());
    if (exact) return pick(exact.item, exact.packId);
    const match = items.filter((item) => item.name.toLowerCase().includes(code.trim().toLowerCase()) || item.nameUr?.includes(code.trim()));
    if (code.trim() && match.length === 1) return pick(match[0]!, null);
    if (code.trim() && match.length === 0) setMissing(code.trim());
  }

  if (items.length === 0) {
    return (
      <Empty text={t("noItems")}>
        <LinkButton look="main" href="/app/items/new">
          {t("addItems")}
        </LinkButton>
      </Empty>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <BarcodeIcon size={24} className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-soft" />
          <input
            ref={box}
            autoFocus
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              setShown(pageSize);
              setMissing("");
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") enter(text);
              if (event.key === "Escape") setText("");
            }}
            aria-label={t("scan")}
            placeholder={t("scan")}
            className="min-h-14 w-full rounded-2xl border-2 border-ink bg-surface ps-12 pe-12 text-lg placeholder:text-soft"
          />
          {text && (
            <button
              type="button"
              aria-label={t("clear")}
              onClick={() => {
                setText("");
                box.current?.focus();
              }}
              className="absolute end-2 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-xl hover:bg-canvas"
            >
              <XIcon size={18} weight="bold" />
            </button>
          )}
        </div>
        <button
          type="button"
          aria-label={t("scanCamera")}
          onClick={() => setScanning(true)}
          className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-line-strong bg-surface hover:border-ink lg:hidden"
        >
          <CameraIcon size={24} />
        </button>
      </div>

      {missing && (
        <p role="alert" className="mt-2 rounded-xl bg-owed-tint px-4 py-2.5 text-owed">
          {t("notFound", { text: missing })}
        </p>
      )}

      {categories.length > 0 && (
        <div className="mt-3 -mx-4 flex gap-2 slide-row px-4 pb-1 lg:mx-0 lg:px-0">
          {["", ...categories].map((one) => (
            <button
              key={one}
              type="button"
              aria-pressed={category === one}
              onClick={() => {
                setCategory(one);
                setShown(pageSize);
              }}
              className={`min-h-10 shrink-0 rounded-full border px-4 text-sm font-medium whitespace-nowrap ${category === one ? "border-ink bg-ink text-white" : "border-line-strong bg-surface hover:border-ink"}`}
            >
              {one || tCommon("all")}
            </button>
          ))}
        </div>
      )}

      <div className="mt-3 min-h-0 flex-1 overflow-y-auto">
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(9rem,45%),1fr))] gap-2.5">
          {found.slice(0, shown).map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => pick(item, null)}
                className="flex h-full min-h-24 w-full flex-col justify-between gap-2 rounded-2xl border border-line bg-surface p-3 text-start shadow-card hover:border-ink active:bg-brass-tint"
              >
                <span className="flex gap-2.5">
                  {item.imageKey && (
                    // The picture is private, so it comes through our own API and not next/image.
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={pictureUrl(item.imageKey)} alt="" loading="lazy" className="h-12 w-12 shrink-0 rounded-lg object-cover" />
                  )}
                  <span className="line-clamp-2 font-medium">{locale === "ur" ? (item.nameUr ?? item.name) : item.name}</span>
                </span>
                <span className="flex flex-wrap items-baseline justify-between gap-x-2">
                  <Money paisa={item.salePrice} className="font-semibold" />
                  {item.tracksStock && (
                    <span className={`text-sm ${item.stock <= 0 ? "text-owed" : "text-soft"}`}>
                      {item.stock <= 0 ? t("outOfStock") : t("left", { count: formatQuantity(item.stock) })}
                    </span>
                  )}
                </span>
              </button>
            </li>
          ))}
        </ul>
        {found.length === 0 && <p className="py-10 text-center text-soft">{tCommon("nothingFound")}</p>}
        {found.length > shown && (
          <Button className="mx-auto my-4 flex" onClick={() => setShown(shown + pageSize)}>
            {tCommon("showMore")}
          </Button>
        )}
      </div>

      <CameraScan open={isScanning} onClose={() => setScanning(false)} onCode={enter} />
    </div>
  );
}
