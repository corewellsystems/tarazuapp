import { StyleSheet, View } from "react-native";
import { useTranslations } from "use-intl";
import type { Method } from "@/logic/save-bill";
import { toKhata, useReturn } from "@/logic/use-return";
import type { SaleDetail } from "@/server/services/sales";
import { nameOf } from "~/lib/item-name";
import { useShop } from "~/lib/session";
import { useLoad } from "~/lib/use-load";
import { useSave } from "~/lib/use-save";
import { colors, radius } from "~/theme";
import { useQuantityText } from "~/ui/amounts";
import { Button } from "~/ui/button";
import { Field, NumberField, SelectField, ToggleField } from "~/ui/field";
import { ErrorNote } from "~/ui/layout";
import { Sheet } from "~/ui/sheet";
import { Money, T } from "~/ui/text";
import { useToast } from "~/ui/toast";

type ReturnSheetProps = { sale: SaleDetail; open: boolean; onClose: () => void; onSaved: () => void };

/** Takes goods back from an old bill. */
export function ReturnSheet({ open, ...form }: ReturnSheetProps) {
  const { data: methods } = useLoad<Method[]>("/api/v1/methods");
  return open && methods && <ReturnForm methods={methods} {...form} />;
}

function ReturnForm({ sale, methods, onClose, onSaved }: Omit<ReturnSheetProps, "open"> & { methods: Method[] }) {
  const t = useTranslations("Sale");
  const tCommon = useTranslations("Common");
  const tErrors = useTranslations("Errors");
  const toast = useToast();
  const quantity = useQuantityText();
  const { save, isSaving, error } = useSave();
  const form = useReturn(sale, methods, useShop().business.roundTo);

  async function submit() {
    if (!(await save("POST", "/api/v1/returns", form.body()))) return;
    toast(tCommon("saved"));
    onClose();
    onSaved();
  }

  return (
    <Sheet
      open
      onClose={onClose}
      title={t("returnTitle")}
      footer={
        <>
          <ErrorNote error={error} />
          <Button look="main" big label={isSaving ? tCommon("saving") : t("saveReturn")} disabled={isSaving || !form.isReady} onPress={submit} />
        </>
      }
    >
      {form.lines.map((line) => (
        <NumberField
          key={line.id}
          label={nameOf(line)}
          hint={line.left > 0 ? t("returnMax", { count: quantity(line.left, line.unit, { pack: line.pack }) }) : t("returned")}
          error={line.isWrong ? tErrors("amountInvalid") : undefined}
          placeholder="0"
          editable={line.left > 0}
          value={line.text}
          onChangeText={(text) => form.setQuantity(line.id, text)}
        />
      ))}
      <ToggleField label={t("backInStock")} hint={t("backInStockHint")} value={form.isGood} onChange={form.setGood} />
      <SelectField
        label={t("refundBy")}
        value={form.refundBy}
        onChange={form.setRefundBy}
        options={[...(sale.party ? [{ value: toKhata, label: t("refundKhata") }] : []), ...methods.map((method) => ({ value: method.id, label: method.name }))]}
      />
      <Field label={tCommon("reason")} optionalText={tCommon("optional")} value={form.reason} onChangeText={form.setReason} />
      <View style={styles.total}>
        <T size={18}>{t("refund")}</T>
        <Money paisa={form.total} size={24} weight="bold" />
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  total: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 14, borderRadius: radius.normal, backgroundColor: colors.canvas },
});
