import type { AppRequest } from "@/shared/mobile-app";

declare global {
  interface Window {
    /** Only there when the page is open inside our mobile app. */
    ReactNativeWebView?: { postMessage: (message: string) => void };
  }
}

export const isInsideApp = () => typeof window !== "undefined" && Boolean(window.ReactNativeWebView);

const askApp = (request: AppRequest) => window.ReactNativeWebView!.postMessage(JSON.stringify(request));

/** Prints the page. The app says when it is done by sending the same "afterprint" a browser sends. */
export function printPage(): void {
  if (isInsideApp()) askApp({ kind: "print" });
  else window.print();
}

/** Saves a file: as a download, or through the phone's share box inside the app. */
export async function saveFile(fileName: string, file: Blob): Promise<void> {
  if (isInsideApp()) {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const text = Array.from(bytes, (byte) => String.fromCharCode(byte)).join("");
    return askApp({ kind: "save", fileName, base64: btoa(text) });
  }
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(link.href);
}
