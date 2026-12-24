import { useState } from "react";
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTranslations } from "use-intl";
import type { ApiError } from "@/lib/api";
import type { useSelling } from "@/logic/use-selling";
import { formatMoney } from "@/shared/money";
import { useShop } from "~/lib/session";
import { colors } from "~/theme";
import { Button, IconButton } from "~/ui/button";
import { Field, NumberField } from "~/ui/field";
import { CaretDownIcon, PauseIcon, UserIcon, XIcon } from "~/ui/icons";
import { ErrorNote } from "~/ui/layout";
import { Money, T } from "~/ui/text";
import { BillLines } from "./bill-lines";

type BillViewProps = {
  selling: ReturnType<typeof useSelling>;
  error: ApiError | null;
  onClose: () => void;
  onCustomer: () => void;
  onUdhaar: () => void;
  onOther: () => void;
  onHold: () => void;
};

/** The bill itself, over the items: who buys, what, and the buttons that save it. */
export function BillView({ selling, error, onClose, onCustomer, onUdhaar, onOther, onHold }: BillViewProps) {
  const t = useTranslations("Sale");
  const insets = useSafeAreaInsets();
  const { bill, canSave, cash } = selling;
  const { party, totals, lines } = bill;
  const [hasExtras, setExtrasShown] = useState(false);

  return (
    <KeyboardAvoidingView behavior="padding" style={[styles.all, { paddingTop: insets.top }]}>
      <View style={styles.top}>
        <Pressable accessibilityRole="button" onPress={onCustomer} style={styles.customer}>
          <UserIcon size={24} color={colors.ink} />
          <View style={styles.fill}>
            <T weight="semibold" oneLine>
              {party?.name ?? t("walkIn")}
            </T>
            {party && party.balance !== 0 && (
              <T size={14} tone={party.balance > 0 ? "owed" : "paid"}>
                {t(party.balance > 0 ? "owes" : "hasAdvance", { amount: formatMoney(Math.abs(party.balance)) })}
              </T>
            )}
          </View>
        </Pressable>
        {party && <IconButton label={t("walkIn")} icon={XIcon} size={20} onPress={() => bill.setParty(null)} />}
        <IconButton label={t("title")} icon={CaretDownIcon} onPress={onClose} />
      </View>

      <ScrollView style={styles.fill} keyboardShouldPersistTaps="handled">
        <BillLines bill={bill} />
        {lines.length > 0 && (
          <View style={styles.extras}>
            <Pressable accessibilityRole="button" accessibilityState={{ expanded: hasExtras }} onPress={() => setExtrasShown(!hasExtras)} style={styles.extrasTop}>
              <T weight="medium" style={styles.fill}>
                {t("extras")}
              </T>
              <CaretDownIcon size={16} color={colors.soft} weight="bold" style={hasExtras && styles.up} />
            </Pressable>
            {hasExtras && <ExtraFields selling={selling} />}
          </View>
        )}
      </ScrollView>

      <View style={[styles.bottom, { paddingBottom: insets.bottom + 8 }]}>
        {totals.discount > 0 && <TotalRow name={t("discount")} paisa={-totals.discount} />}
        {totals.tax > 0 && <TotalRow name={t("tax")} paisa={totals.tax} />}
        {totals.charges > 0 && <TotalRow name={t("charges")} paisa={totals.charges} />}
        {totals.roundOff !== 0 && <TotalRow name={t("roundOff")} paisa={totals.roundOff} />}
        <View style={styles.total}>
          <T size={18} weight="semibold">
            {t("total")}
          </T>
          <Money paisa={totals.grandTotal} size={27} weight="bold" />
        </View>
        <ErrorNote error={error} />
        <Button look="main" big label={t("cash")} disabled={!canSave || !cash} onPress={() => selling.payCash(true)}>
          {lines.length > 0 && <Money paisa={totals.grandTotal} size={19} weight="semibold" />}
        </Button>
        <View style={styles.row}>
          <Button style={styles.half} label={t("udhaar")} disabled={!canSave} onPress={onUdhaar} />
          <Button style={styles.half} label={t("otherWays")} disabled={!canSave} onPress={onOther} />
        </View>
        <View style={styles.row}>
          <Button style={styles.half} small look="quiet" icon={PauseIcon} label={t("hold")} disabled={lines.length === 0} onPress={onHold} />
          <Button style={styles.half} small look="quiet" label={t("clear")} disabled={lines.length === 0} onPress={bill.clear} />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

function ExtraFields({ selling: { bill } }: { selling: ReturnType<typeof useSelling> }) {
  const t = useTranslations("Sale");
  const tCommon = useTranslations("Common");
  const tErrors = useTranslations("Errors");
  const { can } = useShop();
  return (
    <View style={styles.fields}>
      <View style={styles.row}>
        <NumberField
          frameStyle={styles.half}
          label={t("discount")}
          hint={t("discountHint")}
          value={bill.extras.discount}
          editable={can("sales.discount")}
          keyboardType="default"
          error={bill.wrongDiscount ? tErrors("amountInvalid") : undefined}
          onChangeText={(discount) => bill.setExtras({ discount })}
        />
        <NumberField frameStyle={styles.half} label={t("charges")} value={bill.extras.charges} error={bill.wrongCharges ? tErrors("amountInvalid") : undefined} onChangeText={(charges) => bill.setExtras({ charges })} />
      </View>
      <Field label={tCommon("note")} value={bill.extras.note} maxLength={200} onChangeText={(note) => bill.setExtras({ note })} />
    </View>
  );
}

function TotalRow({ name, paisa }: { name: string; paisa: number }) {
  return (
    <View style={styles.between}>
      <T size={14} tone="soft">
        {name}
      </T>
      <Money paisa={paisa} size={14} tone="soft" />
    </View>
  );
}

const styles = StyleSheet.create({
  all: { position: "absolute", top: 0, bottom: 0, start: 0, end: 0, backgroundColor: colors.surface },
  fill: { flex: 1, minWidth: 0 },
  top: { flexDirection: "row", alignItems: "center", minHeight: 60, paddingEnd: 6, borderBottomWidth: 1, borderColor: colors.line },
  customer: { flex: 1, minWidth: 0, minHeight: 58, flexDirection: "row", alignItems: "center", gap: 12, paddingStart: 16 },
  extras: { borderTopWidth: 1, borderColor: colors.line, paddingHorizontal: 16 },
  extrasTop: { minHeight: 52, flexDirection: "row", alignItems: "center" },
  up: { transform: [{ rotate: "180deg" }] },
  fields: { gap: 12, paddingBottom: 16 },
  bottom: { borderTopWidth: 1, borderColor: colors.line, paddingHorizontal: 16, paddingTop: 10, gap: 8 },
  between: { flexDirection: "row", justifyContent: "space-between" },
  total: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between" },
  row: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  half: { flex: 1 },
});
