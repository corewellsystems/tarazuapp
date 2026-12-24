import { requireNativeModule } from "expo";

export type Printer = { kind: "bluetooth" | "network"; address: string };
export type PairedDevice = { name: string; address: string };

type TarazuPhone = {
  pairedDevices(): Promise<PairedDevice[]>;
  printReceipt(html: string, dots: number, printer: Printer): Promise<void>;
  printPage(html: string, name: string): Promise<void>;
  printWebView(tag: number, name: string): Promise<void>;
  setCookies(address: string, cookies: string[]): void;
  readCookies(address: string): string | null;
  clearCookies(): void;
};

/** Our own Android part. What each one does is written in TarazuPhoneModule.kt. */
export default requireNativeModule<TarazuPhone>("TarazuPhone");
