import { View } from "react-native";
import { useTranslations } from "use-intl";
import type { Shortage } from "@/logic/use-bill";
import { nameOf } from "~/lib/item-name";
import { useQuantityText } from "~/ui/amounts";
import { Button } from "~/ui/button";
import { Panel } from "~/ui/layout";
import { Sheet } from "~/ui/sheet";
import { T } from "~/ui/text";

type ShortStockSheetProps = { open: boolean; shortages: Shortage[]; isSaving: boolean; onBack: () => void; onSell: () => void };

/** Asks before a bill sells more than the stock shows. */
export function ShortStockSheet({ open, shortages, isSaving, onBack, onSell }: ShortStockSheetProps) {
  const t = useTranslations("Sale");
  const quantityText = useQuantityText();
  return (
    <Sheet
      open={open}
      onClose={onBack}
      title={t("shortTitle")}
      footer={
        <>
          <Button look="main" big label={t("goBack")} onPress={onBack} />
          <Button look="danger" label={t("sellAnyway")} disabled={isSaving} onPress={onSell} />
        </>
      }
    >
      <T>{t("shortText")}</T>
      {shortages.map(({ item, needed }) => (
        <Panel key={item.id} style={{ padding: 14 }}>
          <T weight="semibold">{nameOf(item)}</T>
          <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", columnGap: 16 }}>
            <T tone="owed">{`${t("inStock")}: ${quantityText(item.stock, item.unit)}`}</T>
            <T>{`${t("onBill")}: ${quantityText(needed, item.unit)}`}</T>
          </View>
        </Panel>
      ))}
      <T size={14} tone="soft">
        {t("shortHint")}
      </T>
    </Sheet>
  );
}
