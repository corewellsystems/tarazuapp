"use client";

import { PlusIcon, TrashIcon } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useRef } from "react";
import { useShop } from "@/components/app/shop";
import { Button } from "@/components/ui/button";
import { Field, SelectField, ToggleField } from "@/components/ui/field";
import { Panel } from "@/components/ui/layout";
import { PictureField } from "@/components/ui/picture-field";
import { useToast } from "@/components/ui/toast";
import { useSave } from "@/lib/api";
import { useErrorText } from "@/logic/use-error-text";
import { useItemForm, type SavedItem } from "@/logic/use-item-form";
import { units, type Unit } from "@/shared/units";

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

  const form = useItemForm({ saved, parent });
  const { texts, set, setPack } = form;

  const problem = (name: string, empty: boolean) => {
    const found = form.problem(name, empty) ?? (error?.fields?.includes(name) ? "fieldInvalid" : undefined);
    return found && tErrors(found);
  };

  async function submit(addAnother: boolean) {
    const input = form.read();
    if (!input) return;
    if (!(await save("POST", "/api/v1/items", input))) return;
    toast(tCommon("saved"));
    if (!addAnother) return router.replace(`/app/items/${input.id}`);
    form.startNext();
    nameBox.current?.focus();
  }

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
              onChange={(event) => form.setBarcode(index, event.target.value)}
            />
          ))}
          <p className="mt-1 flex gap-4">
            <TextButton onClick={form.addMadeBarcode}>{t("makeBarcode")}</TextButton>
            {texts.barcodes.at(-1) && <TextButton onClick={form.addBarcode}>{t("addBarcode")}</TextButton>}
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
                <Button look="quiet" aria-label={tCommon("remove")} onClick={() => form.removePack(index)}>
                  <TrashIcon size={20} />
                </Button>
              </div>
            ))}
            <Button size="small" className="mt-3" onClick={form.addPack}>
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
