import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { useTranslations } from "use-intl";
import { notes, useCashCount } from "@/logic/use-cash-count";
import type { Shift } from "@/server/services/register";
import { formatMoney } from "@/shared/money";
import { useOutbox } from "~/lib/outbox";
import { useSave } from "~/lib/use-save";
import { colors, radius } from "~/theme";
import { Button } from "~/ui/button";
import { Field, NumberField } from "~/ui/field";
import { ErrorNote, Notice } from "~/ui/layout";
import { Sheet } from "~/ui/sheet";
import { Money, T, ltr } from "~/ui/text";
import { useToast } from "~/ui/toast";

type CountSheetProps = { shift: Shift; seesExpected: boolean; open: boolean; onClose: () => void; onSaved: () => void };

/** Counts the drawer by its notes and closes it. */
export const CountSheet = ({ open, ...form }: CountSheetProps) => open && <CountForm {...form} />;

function CountForm({ shift, seesExpected, onClose, onSaved }: Omit<CountSheetProps, "open">) {
  const t = useTranslations("Register");
  const tCommon = useTranslations("Common");
  const tErrors = useTranslations("Errors");
  const tOffline = useTranslations("Offline");
  const toast = useToast();
  const { save, isSaving, error } = useSave();
  const { pieces, text, counted, setPieces, setText } = useCashCount();
  const [note, setNote] = useState("");
  const waiting = useOutbox().bills.length;

  async function close() {
    if (!(await save("POST", `/api/v1/register/${shift.id}/close`, { countedCash: counted, note: note.trim() || null }))) return;
    toast(t("closed"));
    onClose();
    onSaved();
  }

  return (
    <Sheet
      open
      onClose={onClose}
      title={t("closeTitle")}
      footer={
        <>
          <ErrorNote error={error} />
          {waiting > 0 && <Notice>{tOffline("closeFirst", { count: waiting })}</Notice>}
          <Button look="main" big label={isSaving ? tCommon("saving") : t("close")} disabled={isSaving || counted === null || waiting > 0} onPress={close} />
        </>
      }
    >
      <T weight="medium">{t("countHelp")}</T>
      <View style={styles.notes}>
        {notes.map((value) => (
          <NumberField key={value} frameStyle={styles.note} label={ltr(`${value} ×`)} keyboardType="number-pad" value={pieces[value] ?? ""} onChangeText={(typed) => setPieces(value, typed)} />
        ))}
      </View>
      <NumberField label={t("counted")} error={text.trim() && counted === null ? tErrors("amountInvalid") : undefined} value={text} onChangeText={setText} />
      {seesExpected && counted !== null && (
        <View style={styles.compare}>
          <T>
            {t("shouldBe")}: <Money paisa={shift.expectedCash} />
          </T>
          <Difference paisa={counted - shift.expectedCash} />
        </View>
      )}
      <Field label={tCommon("note")} optionalText={tCommon("optional")} value={note} onChangeText={setNote} />
    </Sheet>
  );
}

/** How far the counted cash is from what it should be. */
export function Difference({ paisa }: { paisa: number }) {
  const t = useTranslations("Register");
  return (
    <T weight="semibold" tone={paisa < 0 ? "owed" : "paid"}>
      {paisa === 0 ? t("exact") : t(paisa < 0 ? "short" : "extra", { amount: formatMoney(Math.abs(paisa)) })}
    </T>
  );
}

const styles = StyleSheet.create({
  notes: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  note: { flexGrow: 1, flexBasis: "29%" },
  compare: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: 10, padding: 14, borderRadius: radius.normal, backgroundColor: colors.canvas },
});
