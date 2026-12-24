import * as SecureStore from "expo-secure-store";
import { useCallback, useState } from "react";
import { PermissionsAndroid, Platform } from "react-native";
import type { ReceiptData } from "@/components/receipt/receipt-data";
import type { ApiError } from "@/lib/api";
import TarazuPhone, { type PairedDevice, type Printer } from "../../modules/tarazu-phone";
import { receiptForRoll, receiptToPrint } from "./receipt-page";
import { useShop } from "./session";

export type SavedPrinter = Printer & { name: string };

export function savedPrinter(): SavedPrinter | null {
  const saved = SecureStore.getItem("printer");
  return saved ? (JSON.parse(saved) as SavedPrinter) : null;
}

export function savePrinter(printer: SavedPrinter | null): void {
  if (printer) SecureStore.setItem("printer", JSON.stringify(printer));
  else void SecureStore.deleteItemAsync("printer");
}

/** Our Android part gives its errors one of our own codes. */
const errorOf = (error: unknown): ApiError => ({ code: (error as { code?: string }).code ?? "unexpected" });

/** Android 12 and newer let an app use a Bluetooth printer only after the person says yes. */
const bluetooth = "android.permission.BLUETOOTH_CONNECT";
const isOldAndroid = Number(Platform.Version) < 31;
const askForBluetooth = async () => isOldAndroid || (await PermissionsAndroid.request(bluetooth)) === "granted";
export const mayUseBluetooth = async () => isOldAndroid || (await PermissionsAndroid.check(bluetooth));

export async function findPrinters(): Promise<{ devices: PairedDevice[] } | { error: ApiError }> {
  if (!(await askForBluetooth())) return { error: { code: "bluetooth_permission" } };
  return TarazuPhone.pairedDevices().then(
    (devices) => ({ devices }),
    (error: unknown) => ({ error: errorOf(error) }),
  );
}

/** Prints receipts of the open shop. */
export function usePrinter() {
  const { business } = useShop();
  const [isPrinting, setPrinting] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  /** On the chosen printer, or through Android's print box when there is none or the paper is A4. */
  const print = useCallback(
    async (receipt: ReceiptData, isOther = false): Promise<boolean> => {
      setPrinting(true);
      setError(null);
      try {
        const printer = isOther ? null : savedPrinter();
        const roll = printer && receiptForRoll(receipt, business);
        if (!roll) await TarazuPhone.printPage(receiptToPrint(receipt, business), receipt.number);
        else if (printer.kind === "bluetooth" && !(await askForBluetooth())) throw { code: "bluetooth_permission" };
        else await TarazuPhone.printReceipt(roll.html, roll.dots, { kind: printer.kind, address: printer.address });
        return true;
      } catch (problem) {
        setError(errorOf(problem));
        return false;
      } finally {
        setPrinting(false);
      }
    },
    [business],
  );

  return { print, isPrinting, error };
}
