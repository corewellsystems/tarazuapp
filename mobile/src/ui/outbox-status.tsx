import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useTranslations } from "use-intl";
import { useErrorText } from "@/logic/use-error-text";
import { useIsOnline } from "~/lib/online";
import { useOutbox } from "~/lib/outbox";
import { colors, creamBox, radius } from "~/theme";
import { Button } from "./button";
import { ArrowClockwiseIcon, WarningIcon, WifiSlashIcon } from "./icons";
import { Panel } from "./layout";
import { Sheet } from "./sheet";
import { Money, T, ltr } from "./text";
import { when } from "./when";

/** Says when there is no internet and how many bills are waiting. Silent when there is nothing to say. */
export function OutboxStatus() {
  const t = useTranslations("Offline");
  const tPhone = useTranslations("Phone");
  const errorText = useErrorText();
  const isOnline = useIsOnline();
  const { bills, sendNow, drop } = useOutbox();
  const [isOpen, setOpen] = useState(false);
  const [isSending, setSending] = useState(false);
  if (isOnline && bills.length === 0) return null;

  const hasProblem = bills.some((bill) => bill.problem);
  const Icon = hasProblem ? WarningIcon : isOnline ? ArrowClockwiseIcon : WifiSlashIcon;
  const text = bills.length > 0 ? t("waiting", { count: bills.length }) : t("noInternet");

  async function send() {
    setSending(true);
    await sendNow();
    setSending(false);
  }

  return (
    <>
      <Pressable accessibilityRole="button" onPress={() => setOpen(true)} style={[styles.pill, hasProblem && styles.problem]}>
        <Icon size={18} weight="bold" color={hasProblem ? colors.owed : colors.ink} />
        <T size={13} weight="semibold" tone={hasProblem ? "owed" : "ink"} oneLine>
          {text}
        </T>
      </Pressable>

      <Sheet
        open={isOpen}
        onClose={() => setOpen(false)}
        title={text}
        footer={bills.length > 0 && <Button look="main" label={t("sendNow")} disabled={!isOnline || isSending} onPress={send} />}
      >
        <T tone="soft">{tPhone("offlineExplain")}</T>
        {bills.length > 0 && (
          <Panel>
            {bills.map((bill, index) => (
              <View key={bill.id} style={[styles.bill, index > 0 && styles.line]}>
                <View style={styles.row}>
                  <T weight="semibold">{ltr(bill.offlineCode)}</T>
                  <Money paisa={bill.grandTotal} weight="semibold" />
                </View>
                {bill.input.soldAt && (
                  <T size={13} tone="soft">
                    {when(bill.input.soldAt, true)}
                  </T>
                )}
                {bill.problem && (
                  <>
                    <T tone="owed">{errorText({ code: bill.problem })}</T>
                    <Button small look="danger" label={t("drop")} onPress={() => drop(bill.id)} />
                  </>
                )}
              </View>
            ))}
          </Panel>
        )}
      </Sheet>
    </>
  );
}

const styles = StyleSheet.create({
  pill: { ...creamBox, flexDirection: "row", alignItems: "center", gap: 7, minHeight: 38, borderRadius: radius.normal, paddingHorizontal: 11, flexShrink: 1 },
  problem: { backgroundColor: colors.owedTint, experimental_backgroundImage: "none", borderColor: colors.owedTint },
  bill: { paddingHorizontal: 14, paddingVertical: 10, gap: 4 },
  line: { borderTopWidth: 1, borderColor: colors.line },
  row: { flexDirection: "row", justifyContent: "space-between", gap: 12 },
});
