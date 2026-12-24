import { StyleSheet, View } from "react-native";
import { useTranslations } from "use-intl";
import type { ReceiptData } from "@/components/receipt/receipt-data";
import type { ApiError } from "@/lib/api";
import { colors, creamBox, radius } from "~/theme";
import { Button } from "~/ui/button";
import { ErrorNote } from "~/ui/layout";
import { BalanceBeam } from "~/ui/logo";
import { ReceiptButtons } from "~/ui/receipt-buttons";
import { Sheet } from "~/ui/sheet";
import { Money, T, ltr } from "~/ui/text";

type SavedSheetProps = { receipt: ReceiptData | null; isPrinting: boolean; error: ApiError | null; onPrint: (receipt: ReceiptData, isOther?: boolean) => void; onNext: () => void };

/** Shows the change in large numbers, because that is what the cashier needs next. */
export function SavedSheet({ receipt, isPrinting, error, onPrint, onNext }: SavedSheetProps) {
  const t = useTranslations("Sale");
  const [text, tone] = !receipt ? [] : receipt.change > 0 ? (["giveBack", "paid"] as const) : receipt.onKhata > 0 ? (["goesToKhata", "owed"] as const) : (["total", "ink"] as const);
  return (
    <Sheet open={receipt !== null} onClose={onNext} title={t("savedTitle")} footer={<Button look="main" big label={t("newBill")} onPress={onNext} />}>
      {receipt && (
        <>
          <View style={styles.middle}>
            <BalanceBeam total={receipt.grandTotal} paid={receipt.grandTotal - receipt.onKhata} width={128} />
            <T tone="soft">{ltr(receipt.number)}</T>
            {receipt.isOffline && (
              <View style={styles.offline}>
                <T center>{t("savedOffline")}</T>
              </View>
            )}
            <T size={18}>{t(text!)}</T>
            <Money paisa={receipt.change || receipt.onKhata || receipt.grandTotal} size={36} weight="bold" tone={tone} />
          </View>
          <ErrorNote error={error} />
          <ReceiptButtons receipt={receipt} isPrinting={isPrinting} onPrint={onPrint} />
        </>
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  middle: { alignItems: "center", gap: 4 },
  offline: { ...creamBox, borderColor: colors.creamLine, borderRadius: radius.normal, paddingHorizontal: 14, paddingVertical: 9 },
});
