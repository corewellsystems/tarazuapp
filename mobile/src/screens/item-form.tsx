import { useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { useTranslations } from "use-intl";
import { categoriesOf } from "@/logic/find-items";
import { useItemForm, type SavedItem } from "@/logic/use-item-form";
import type { CatalogItem } from "@/server/services/items";
import { units, type Unit } from "@/shared/units";
import { useShop } from "~/lib/session";
import { useLoad } from "~/lib/use-load";
import { useSave } from "~/lib/use-save";
import { colors, radius } from "~/theme";
import { Button, IconButton } from "~/ui/button";
import { Field, NumberField, SelectField, SuggestField, ToggleField } from "~/ui/field";
import { BarcodeIcon, CaretDownIcon, PlusIcon, TrashIcon } from "~/ui/icons";
import { ErrorNote, Notice, Page, Panel, Row } from "~/ui/layout";
import { PictureField } from "~/ui/picture-field";
import { ScanSheet } from "~/ui/scan-sheet";
import { T } from "~/ui/text";
import { useToast } from "~/ui/toast";

type ItemFormProps = {
  /** The item being changed. */
  saved?: SavedItem;
  /** The main item, when adding a size or colour of it. */
  parent?: { id: string; name: string; item: SavedItem };
};

export function ItemForm({ saved, parent }: ItemFormProps) {
  const t = useTranslations("Items");
  const tSale = useTranslations("Sale");
  const tErrors = useTranslations("Errors");
  const tCommon = useTranslations("Common");
  const router = useRouter();
  const toast = useToast();
  const shop = useShop();
  const { data: catalog } = useLoad<{ items: CatalogItem[] }>("/api/v1/catalog");
  const { save, isSaving, error } = useSave();
  const [showsMore, setShowsMore] = useState(Boolean(saved));
  /** Where the scanned code goes. */
  const [scanFor, setScanFor] = useState<((code: string) => void) | null>(null);

  const form = useItemForm({ saved, parent });
  const { texts, set, setPack } = form;
  const optionalText = tCommon("optional");

  const problem = (name: string, empty: boolean) => {
    const found = form.problem(name, empty) ?? (error?.fields?.includes(name) ? "fieldInvalid" : undefined);
    return found && tErrors(found);
  };
  const scanButton = (onCode: (code: string) => void) => <IconButton label={tSale("scanCamera")} icon={BarcodeIcon} onPress={() => setScanFor(() => onCode)} />;

  async function submit(addAnother: boolean) {
    const input = form.read();
    if (!input) return;
    if (!(await save("POST", "/api/v1/items", input))) return;
    toast(tCommon("saved"));
    if (addAnother) form.startNext();
    else router.back();
  }

  return (
    <Page
      footer={
        <>
          {form.isWrong ? <Notice tone="bad">{tErrors("invalid")}</Notice> : <ErrorNote error={error} />}
          <View style={styles.row}>
            {!saved && !parent && <Button style={styles.fill} label={t("saveAndNew")} disabled={isSaving} onPress={() => submit(true)} />}
            <Button look="main" style={styles.fill} label={isSaving ? tCommon("saving") : t("saveItem")} disabled={isSaving} onPress={() => submit(false)} />
          </View>
        </>
      }
    >
      <Panel style={styles.box}>
        {parent ? (
          <Field label={t("variant")} hint={t("variantOf", { item: parent.name })} error={problem("variant", true)} value={texts.variant} onChangeText={(variant) => set({ variant })} />
        ) : (
          <>
            <Field label={t("name")} error={problem("name", true)} value={texts.name} onChangeText={(name) => set({ name })} />
            <Field label={t("nameUr")} optionalText={optionalText} value={texts.nameUr} onChangeText={(nameUr) => set({ nameUr })} />
          </>
        )}
        <NumberField label={t("salePrice")} error={problem("salePrice", !texts.price.trim())} value={texts.price} onChangeText={(price) => set({ price })} />
        <View style={styles.codes}>
          {texts.barcodes.map((code, index) => (
            <Field
              key={index}
              isLtr
              label={index ? `${t("barcode")} ${index + 1}` : t("barcode")}
              optionalText={optionalText}
              value={code}
              onChangeText={(text) => form.setBarcode(index, text)}
              end={scanButton((found) => form.setBarcode(index, found))}
            />
          ))}
          <View style={styles.row}>
            <Button small look="quiet" label={t("makeBarcode")} onPress={form.addMadeBarcode} />
            {texts.barcodes.at(-1) !== "" && <Button small look="quiet" label={t("addBarcode")} onPress={form.addBarcode} />}
          </View>
        </View>
        <SuggestField label={t("category")} optionalText={optionalText} suggestions={categoriesOf(catalog?.items ?? [])} value={texts.category} onChangeText={(category) => set({ category })} />
        <SelectField label={t("unit")} value={texts.unit} onChange={(unit) => set({ unit: unit as Unit })} options={units.map((unit) => ({ value: unit, label: t(`unit_${unit}`) }))} />
        {!saved && texts.tracksStock && (
          <>
            <NumberField label={t("openingStock")} optionalText={optionalText} error={problem("openingQuantity", false)} value={texts.openingQuantity} onChangeText={(openingQuantity) => set({ openingQuantity })} />
            {shop.can("cost.view") && (
              <NumberField label={t("openingCost")} optionalText={optionalText} error={problem("openingCost", false)} value={texts.openingCost} onChangeText={(openingCost) => set({ openingCost })} />
            )}
          </>
        )}
        <PictureField label={t("picture")} value={texts.imageKey} onChange={(imageKey) => set({ imageKey })} />
      </Panel>

      <Panel>
        <Row isFirst title={t("moreDetails")} end={<CaretDownIcon size={20} color={colors.soft} style={showsMore && styles.up} />} onPress={() => setShowsMore(!showsMore)} />
        {showsMore && (
          <View style={styles.box}>
            <Field label={t("brand")} optionalText={optionalText} value={texts.brand} onChangeText={(brand) => set({ brand })} />
            <NumberField label={t("lowStockAt")} optionalText={optionalText} error={problem("lowStockAt", false)} value={texts.lowStock} onChangeText={(lowStock) => set({ lowStock })} />
            <NumberField label={t("taxRate")} optionalText={optionalText} error={problem("taxRate", false)} value={texts.tax} onChangeText={(tax) => set({ tax })} />
            <ToggleField label={t("tracksStock")} hint={t("tracksStockHint")} value={texts.tracksStock} onChange={(tracksStock) => set({ tracksStock })} />
            {saved && <ToggleField label={t("isSold")} value={texts.active} onChange={(active) => set({ active })} />}

            <T weight="semibold">{t("packs")}</T>
            <T size={14} tone="soft">
              {t("packsHint")}
            </T>
            {texts.packs.map((pack, index) => (
              <View key={pack.id} style={styles.pack}>
                <Field label={t("packName")} error={problem(`pack-name-${index}`, true)} value={pack.name} onChangeText={(name) => setPack(index, { name })} />
                <View style={styles.row}>
                  <NumberField frameStyle={styles.fill} label={t("packSize")} error={problem(`pack-size-${index}`, false)} value={pack.size} onChangeText={(size) => setPack(index, { size })} />
                  <NumberField frameStyle={styles.fill} label={t("packPrice")} error={problem(`pack-price-${index}`, false)} value={pack.price} onChangeText={(price) => setPack(index, { price })} />
                </View>
                <Field isLtr label={t("barcode")} optionalText={optionalText} value={pack.barcode} onChangeText={(barcode) => setPack(index, { barcode })} end={scanButton((barcode) => setPack(index, { barcode }))} />
                <Button small look="quiet" icon={TrashIcon} label={tCommon("remove")} onPress={() => form.removePack(index)} />
              </View>
            ))}
            <Button small icon={PlusIcon} label={t("addPack")} onPress={form.addPack} />
          </View>
        )}
      </Panel>
      <ScanSheet open={scanFor !== null} title={t("barcode")} onCode={(code) => scanFor?.(code)} onClose={() => setScanFor(null)} />
    </Page>
  );
}

const styles = StyleSheet.create({
  box: { padding: 16, gap: 16 },
  row: { flexDirection: "row", gap: 10 },
  fill: { flex: 1 },
  codes: { gap: 8 },
  up: { transform: [{ rotate: "180deg" }] },
  pack: { gap: 12, padding: 12, borderWidth: 1, borderColor: colors.line, borderRadius: radius.normal },
});
