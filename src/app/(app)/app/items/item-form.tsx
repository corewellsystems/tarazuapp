"use client";

import { PlusIcon, TrashIcon } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { uuidv7 } from "uuidv7";
import { useShop } from "@/components/app/shop";
import { Button } from "@/components/ui/button";
import { Field, SelectField, ToggleField } from "@/components/ui/field";
import { Panel } from "@/components/ui/layout";
import { PictureField } from "@/components/ui/picture-field";
import { useToast } from "@/components/ui/toast";
import { useErrorText, useSave } from "@/lib/api";
import type { ItemInput } from "@/server/services/items";
import { makeBarcode } from "@/shared/barcode";
import { amountText, formatQuantity, multiplyDivide, parseMoney, parseQuantity } from "@/shared/money";
import { units, type Unit } from "@/shared/units";

type PackText = { id: string; name: string; size: string; price: string; barcode: string };

/** What is in the boxes, as typed. */
type Texts = {
  name: string;
  nameUr: string;
  category: string;
  brand: string;
  unit: Unit;
  price: string;
  barcodes: string[];
  openingQuantity: string;
  openingCost: string;
  lowStock: string;
  tax: string;
  tracksStock: boolean;
  imageKey: string | null;
  active: boolean;
  packs: PackText[];
  variant: string;
};

const blank: Texts = {
  name: "",
  nameUr: "",
  category: "",
  brand: "",
  unit: "piece",
  price: "",
  barcodes: [""],
  openingQuantity: "",
  openingCost: "",
  lowStock: "",
  tax: "",
  tracksStock: true,
  imageKey: null,
  active: true,
  packs: [],
  variant: "",
};

export type SavedItem = Omit<ItemInput, "opening">;

function textsOf(item: SavedItem): Texts {
  return {
    ...blank,
    name: item.name,
    nameUr: item.nameUr ?? "",
    category: item.category ?? "",
    brand: item.brand ?? "",
    unit: item.unit,
    price: amountText(item.salePrice),
    barcodes: item.barcodes.length ? item.barcodes : [""],
    lowStock: item.lowStockAt ? formatQuantity(item.lowStockAt) : "",
    tax: item.taxRate ? amountText(item.taxRate) : "",
    tracksStock: item.tracksStock,
    imageKey: item.imageKey,
    active: item.active,
    packs: item.packs.map((pack) => ({
      id: pack.id,
      name: pack.name,
      size: formatQuantity(pack.size),
      price: amountText(pack.salePrice),
      barcode: pack.barcode ?? "",
    })),
    variant: item.variant ?? "",
  };
}

type ItemFormProps = {
  categories: string[];
  /** The item being changed. */
  saved?: SavedItem;
  /** The main item, when adding a size or colour of it. */
  parent?: { id: string; name: string; item: SavedItem };
};

export function ItemForm({ categories, saved, parent }: ItemFormProps) {
  const t = useTranslations("Items");
  const tErrors = useTranslations("Errors");
  const tCommon = useTranslations("Common");
  const errorText = useErrorText();
  const router = useRouter();
  const toast = useToast();
  const { can } = useShop();
  const { save, isSaving, error } = useSave<{ id: string }>();
  const nameBox = useRef<HTMLInputElement>(null);

  const [texts, setTexts] = useState<Texts>(() =>
    saved ? textsOf(saved) : parent ? { ...textsOf(parent.item), barcodes: [""], packs: [], imageKey: null } : blank,
  );
  const [wrong, setWrong] = useState<Set<string>>(new Set());
  const set = (patch: Partial<Texts>) => setTexts((old) => ({ ...old, ...patch }));

  const problem = (name: string, empty: boolean) =>
    wrong.has(name) ? tErrors(empty ? "required" : "amountInvalid") : error?.fields?.includes(name) ? tErrors("fieldInvalid") : undefined;

  /** Null when something must be fixed first. */
  function read(): ItemInput | null {
    const problems = new Set<string>();
    const need = (name: string, value: number | null) => {
      if (value === null) problems.add(name);
      return value ?? 0;
    };
    const optional = (text: string, parse: (text: string) => number | null, name: string) => (text.trim() ? need(name, parse(text)) : 0);

    const name = parent && texts.variant.trim() ? `${parent.name} ${texts.variant.trim()}` : texts.name.trim();
    if (!name) problems.add("name");
    if (parent && !texts.variant.trim()) problems.add("variant");
    const salePrice = need("salePrice", parseMoney(texts.price));
    const openingQuantity = saved ? 0 : optional(texts.openingQuantity, parseQuantity, "openingQuantity");
    const openingCost = saved ? 0 : optional(texts.openingCost, parseMoney, "openingCost");
    const packs = texts.packs.map((pack, index) => {
      if (!pack.name.trim()) problems.add(`pack-name-${index}`);
      return {
        id: pack.id,
        name: pack.name.trim(),
        size: need(`pack-size-${index}`, parseQuantity(pack.size) || null),
        salePrice: need(`pack-price-${index}`, parseMoney(pack.price)),
        barcode: pack.barcode.trim() || null,
      };
    });
    const input: ItemInput = {
      id: saved?.id ?? uuidv7(),
      name,
      nameUr: texts.nameUr.trim() || null,
      category: texts.category.trim() || null,
      brand: texts.brand.trim() || null,
      parentId: saved?.parentId ?? parent?.id ?? null,
      variant: texts.variant.trim() || null,
      unit: texts.unit,
      salePrice,
      taxRate: optional(texts.tax, parseMoney, "taxRate"),
      lowStockAt: optional(texts.lowStock, parseQuantity, "lowStockAt"),
      tracksStock: texts.tracksStock,
      imageKey: texts.imageKey,
      active: texts.active,
      barcodes: [...new Set(texts.barcodes.map((code) => code.trim()).filter(Boolean))],
      packs,
      opening: openingQuantity > 0 ? { quantity: openingQuantity, cost: multiplyDivide(openingCost, openingQuantity, 1000) } : null,
    };
    setWrong(problems);
    return problems.size ? null : input;
  }

  async function submit(addAnother: boolean) {
    const input = read();
    if (!input) return;
    if (!(await save("POST", "/api/v1/items", input))) return;
    toast(tCommon("saved"));
    if (!addAnother) return router.push(`/app/items/${input.id}`);
    // The next item is often in the same category, so that stays.
    setTexts({ ...blank, category: texts.category, unit: texts.unit });
    nameBox.current?.focus();
  }

  const setPack = (index: number, patch: Partial<PackText>) =>
    set({ packs: texts.packs.map((pack, i) => (i === index ? { ...pack, ...patch } : pack)) });
  const optionalText = tCommon("optional");

  return (
    <form
      noValidate
      className="max-w-3xl space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        void submit(false);
      }}
      // A scanner ends with Enter, which must not save a half-filled form.
      onKeyDown={(event) => {
        if (event.key === "Enter" && (event.target as HTMLElement).dataset.scan) event.preventDefault();
      }}
    >
      <Panel className="grid gap-4 p-5 sm:grid-cols-2">
        {parent ? (
          <Field
            className="sm:col-span-2"
            label={t("variant")}
            hint={t("variantOf", { item: parent.name })}
            error={problem("variant", true)}
            value={texts.variant}
            onChange={(event) => set({ variant: event.target.value })}
            autoFocus
          />
        ) : (
          <>
            <Field ref={nameBox} label={t("name")} error={problem("name", true)} value={texts.name} onChange={(event) => set({ name: event.target.value })} autoFocus={!saved} />
            <Field label={t("nameUr")} optionalText={optionalText} lang="ur" dir="rtl" value={texts.nameUr} onChange={(event) => set({ nameUr: event.target.value })} />
          </>
        )}
        <div>
          {texts.barcodes.map((code, index) => (
            <Field
              key={index}
              className={index ? "mt-2" : ""}
              label={index ? `${t("barcode")} ${index + 1}` : t("barcode")}
              hint={index ? undefined : t("barcodeHint")}
              data-scan="yes"
              dir="ltr"
              value={code}
              onChange={(event) => set({ barcodes: texts.barcodes.map((old, i) => (i === index ? event.target.value : old)) })}
            />
          ))}
          <p className="mt-1 flex gap-4">
            <TextButton onClick={() => set({ barcodes: [...texts.barcodes.filter(Boolean), makeBarcode()] })}>{t("makeBarcode")}</TextButton>
            {texts.barcodes.at(-1) && <TextButton onClick={() => set({ barcodes: [...texts.barcodes, ""] })}>{t("addBarcode")}</TextButton>}
          </p>
        </div>
        <Field
          label={t("salePrice")}
          error={problem("salePrice", !texts.price.trim())}
          inputMode="decimal"
          dir="ltr"
          value={texts.price}
          onChange={(event) => set({ price: event.target.value })}
        />
        <Field
          label={t("category")}
          optionalText={optionalText}
          hint={t("categoryHint")}
          list="item-categories"
          value={texts.category}
          onChange={(event) => set({ category: event.target.value })}
        />
        <datalist id="item-categories">
          {categories.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
        <SelectField
          label={t("unit")}
          value={texts.unit}
          onChange={(event) => set({ unit: event.target.value as Unit })}
          options={units.map((unit) => ({ value: unit, label: t(`unit_${unit}`) }))}
        />
        {!saved && texts.tracksStock && (
          <>
            <Field
              label={t("openingStock")}
              optionalText={optionalText}
              error={problem("openingQuantity", false)}
              inputMode="decimal"
              dir="ltr"
              value={texts.openingQuantity}
              onChange={(event) => set({ openingQuantity: event.target.value })}
            />
            {can("cost.view") && (
              <Field
                label={t("openingCost")}
                optionalText={optionalText}
                error={problem("openingCost", false)}
                inputMode="decimal"
                dir="ltr"
                value={texts.openingCost}
                onChange={(event) => set({ openingCost: event.target.value })}
              />
            )}
          </>
        )}
      </Panel>

      <Panel>
        <details open={Boolean(saved)}>
          <summary className="cursor-pointer px-5 py-4 text-lg font-semibold">{t("moreDetails")}</summary>
          <div className="grid gap-4 px-5 pb-5 sm:grid-cols-2">
            <Field label={t("brand")} optionalText={optionalText} value={texts.brand} onChange={(event) => set({ brand: event.target.value })} />
            <Field
              label={t("lowStockAt")}
              optionalText={optionalText}
              error={problem("lowStockAt", false)}
              inputMode="decimal"
              dir="ltr"
              value={texts.lowStock}
              onChange={(event) => set({ lowStock: event.target.value })}
            />
            <Field
              label={t("taxRate")}
              optionalText={optionalText}
              error={problem("taxRate", false)}
              inputMode="decimal"
              dir="ltr"
              value={texts.tax}
              onChange={(event) => set({ tax: event.target.value })}
            />
            <PictureField label={t("picture")} optionalText={optionalText} value={texts.imageKey} onChange={(imageKey) => set({ imageKey })} />
            <ToggleField label={t("tracksStock")} hint={t("tracksStockHint")} checked={texts.tracksStock} onChange={(tracksStock) => set({ tracksStock })} />
            {saved && <ToggleField label={t("isSold")} checked={texts.active} onChange={(active) => set({ active })} />}
          </div>

          <div className="border-t border-line p-5">
            <h3 className="font-semibold">{t("packs")}</h3>
            <p className="text-sm text-soft">{t("packsHint")}</p>
            {texts.packs.map((pack, index) => (
              <div key={pack.id} className="mt-3 grid grid-cols-2 items-end gap-3 rounded-xl border border-line p-3 sm:grid-cols-[2fr_1fr_1fr_2fr_auto]">
                <Field label={t("packName")} error={problem(`pack-name-${index}`, true)} value={pack.name} onChange={(event) => setPack(index, { name: event.target.value })} />
                <Field label={t("packSize")} error={problem(`pack-size-${index}`, false)} inputMode="decimal" dir="ltr" value={pack.size} onChange={(event) => setPack(index, { size: event.target.value })} />
                <Field label={t("packPrice")} error={problem(`pack-price-${index}`, false)} inputMode="decimal" dir="ltr" value={pack.price} onChange={(event) => setPack(index, { price: event.target.value })} />
                <Field label={t("barcode")} data-scan="yes" dir="ltr" value={pack.barcode} onChange={(event) => setPack(index, { barcode: event.target.value })} />
                <Button look="quiet" aria-label={tCommon("remove")} onClick={() => set({ packs: texts.packs.filter((_, i) => i !== index) })}>
                  <TrashIcon size={20} />
                </Button>
              </div>
            ))}
            <Button size="small" className="mt-3" onClick={() => set({ packs: [...texts.packs, { id: uuidv7(), name: "", size: "", price: "", barcode: "" }] })}>
              <PlusIcon size={18} weight="bold" />
              {t("addPack")}
            </Button>
          </div>
        </details>
      </Panel>

      {error && (
        <p role="alert" className="rounded-xl bg-owed-tint px-4 py-2.5 text-owed">
          {errorText(error)}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" look="main" disabled={isSaving}>
          {isSaving ? tCommon("saving") : t("saveItem")}
        </Button>
        {!saved && !parent && (
          <Button disabled={isSaving} onClick={() => submit(true)}>
            {t("saveAndNew")}
          </Button>
        )}
      </div>
    </form>
  );
}

function TextButton(props: React.ComponentProps<"button">) {
  return <button type="button" className="min-h-9 text-sm font-medium underline underline-offset-4" {...props} />;
}
