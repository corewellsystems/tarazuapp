import { useCallback, useEffect, useState } from "react";
import { AppState, Linking } from "react-native";
import { useTranslations } from "use-intl";
import type { ReceiptData } from "@/components/receipt/receipt-data";
import type { ApiError } from "@/lib/api";
import { findPrinters, mayUseBluetooth, savedPrinter, savePrinter, usePrinter, type SavedPrinter } from "~/lib/printer";
import { useShop } from "~/lib/session";
import { colors } from "~/theme";
import { Button } from "~/ui/button";
import { Field } from "~/ui/field";
import { BluetoothIcon, CheckIcon, PrinterIcon } from "~/ui/icons";
import { ErrorNote, Notice, Page, Panel, Row, TopBar } from "~/ui/layout";
import { T, ltr } from "~/ui/text";
import { useToast } from "~/ui/toast";
import type { PairedDevice } from "../../../modules/tarazu-phone";

const isAddress = (text: string) => /^(\d{1,3}\.){3}\d{1,3}$/.test(text);

/** Chooses the receipt printer of this phone: Bluetooth, or on the shop's Wi-Fi. */
export default function PrinterScreen() {
  const t = useTranslations("Phone");
  const toast = useToast();
  const { business } = useShop();
  const { print, isPrinting, error } = usePrinter();
  const testReceipt = useTestReceipt();
  const [printer, setPrinter] = useState(savedPrinter);
  const [devices, setDevices] = useState<PairedDevice[] | null>(null);
  const [problem, setProblem] = useState<ApiError | null>(null);
  const [address, setAddress] = useState(printer?.kind === "network" ? printer.address : "");

  const look = useCallback(async () => {
    const found = await findPrinters();
    setDevices("devices" in found ? found.devices : null);
    setProblem("error" in found ? found.error : null);
  }, []);

  // Someone goes to the phone's settings to pair the printer, and comes back.
  // Android's question only comes from the button, so a shop with a Wi-Fi printer never sees it.
  useEffect(() => {
    const lookIfAllowed = async () => (await mayUseBluetooth()) && look();
    void lookIfAllowed();
    const watch = AppState.addEventListener("change", (now) => now === "active" && void lookIfAllowed());
    return () => watch.remove();
  }, [look]);

  function choose(next: SavedPrinter | null) {
    savePrinter(next);
    setPrinter(next);
  }

  return (
    <>
      <TopBar title={t("printer")} />
      <Page>
        {business.receiptSize === "a4" && <Notice>{t("printerA4")}</Notice>}
        <Panel>
          <Row isFirst icon={PrinterIcon} title={printer?.name ?? t("printerNone")} text={t("printerPaper")} />
        </Panel>
        <ErrorNote error={error} />
        <Button look="main" label={t("testPrint")} disabled={isPrinting} onPress={async () => (await print(testReceipt)) && printer && toast(t("printed"))} />
        {printer && <Button look="quiet" label={t("printerForget")} onPress={() => choose(null)} />}

        <Panel title={t("printerPaired")}>
          {devices?.map((device, index) => (
            <Row
              key={device.address}
              isFirst={index === 0}
              icon={BluetoothIcon}
              title={device.name}
              end={printer?.address === device.address && <CheckIcon size={22} weight="bold" color={colors.paid} />}
              onPress={() => choose({ kind: "bluetooth", ...device })}
            />
          ))}
          <T tone="soft" style={{ padding: 16 }}>
            {t("printerPairFirst")}
          </T>
          <ErrorNote error={problem} style={{ marginHorizontal: 16, marginBottom: 12 }} />
          {!devices && <Button label={t("printerShow")} onPress={look} style={{ marginHorizontal: 16, marginBottom: 12 }} />}
          <Button label={t("printerBluetooth")} onPress={() => Linking.sendIntent("android.settings.BLUETOOTH_SETTINGS")} style={{ marginHorizontal: 16, marginBottom: 16 }} />
        </Panel>

        <Panel title={t("printerNetwork")} style={{ paddingBottom: 16 }}>
          <Field label={t("printerAddress")} value={address} onChangeText={setAddress} isLtr keyboardType="decimal-pad" frameStyle={{ margin: 16 }} />
          <Button label={t("printerUse")} disabled={!isAddress(address.trim())} onPress={() => choose({ kind: "network", address: address.trim(), name: ltr(address.trim()) })} style={{ marginHorizontal: 16 }} />
        </Panel>
      </Page>
    </>
  );
}

/** A small receipt with both languages, to see that the paper is right. Its number says that it is no sale. */
function useTestReceipt(): ReceiptData {
  const shop = useShop();
  const [soldAt] = useState(() => new Date().toISOString());
  const line = { pack: null, discount: 0 };
  return {
    number: "TEST",
    isOffline: false,
    isCancelled: false,
    soldAt,
    branch: shop.branch,
    person: shop.userName,
    customer: null,
    lines: [
      { ...line, name: "Sugar", nameUr: "چینی", unit: "kg", quantity: 1500, unitPrice: 15000, gross: 22500 },
      { ...line, name: "Tea 190 g", nameUr: "چائے", unit: "piece", quantity: 1000, unitPrice: 42000, gross: 42000 },
    ],
    subtotal: 64500,
    discount: 0,
    tax: 0,
    charges: 0,
    roundOff: 0,
    grandTotal: 64500,
    payments: [],
    change: 0,
    onKhata: 0,
    khataBalance: null,
    dueOn: null,
    note: null,
  };
}
