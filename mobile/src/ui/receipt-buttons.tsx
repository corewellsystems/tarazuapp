import { StyleSheet, View } from "react-native";
import { useTranslations } from "use-intl";
import type { ReceiptData } from "@/components/receipt/receipt-data";
import { receiptMessage } from "@/components/receipt/share";
import { openWhatsapp } from "~/lib/app-info";
import { savedPrinter } from "~/lib/printer";
import { useShop } from "~/lib/session";
import { Button } from "./button";
import { PrinterIcon, WhatsappLogoIcon } from "./icons";

type ReceiptButtonsProps = { receipt: ReceiptData; isPrinting: boolean; onPrint: (receipt: ReceiptData, isOther?: boolean) => void };

/** Print a receipt, or send it on WhatsApp. */
export function ReceiptButtons({ receipt, isPrinting, onPrint }: ReceiptButtonsProps) {
  const t = useTranslations("Common");
  const tPhone = useTranslations("Phone");
  const { business } = useShop();
  return (
    <View style={styles.all}>
      <View style={styles.row}>
        <Button style={styles.half} icon={PrinterIcon} label={t("print")} disabled={isPrinting} onPress={() => onPrint(receipt)} />
        <Button style={styles.half} icon={WhatsappLogoIcon} label="WhatsApp" onPress={() => openWhatsapp(receipt.customer?.phone, receiptMessage(receipt, business))} />
      </View>
      {savedPrinter() && <Button small look="quiet" label={tPhone("printOther")} disabled={isPrinting} onPress={() => onPrint(receipt, true)} />}
    </View>
  );
}

const styles = StyleSheet.create({ all: { gap: 4 }, row: { flexDirection: "row", gap: 10 }, half: { flex: 1 } });
