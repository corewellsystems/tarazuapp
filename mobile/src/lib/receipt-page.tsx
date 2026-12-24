import { PixelRatio } from "react-native";
import { renderToStaticMarkup } from "react-dom/server";
import { Receipt } from "@/components/receipt/receipt";
import type { ReceiptData } from "@/components/receipt/receipt-data";
import type { Business } from "@/server/auth/context";
import { receiptCss } from "~/generated/receipt-css";

/** The website's own receipt as a small page, for the screen, the print box and the receipt printer. */

/** The files inside the app, seen from a page. */
export const appFiles = "file:///android_asset/";

const font = (family: string, weight: number, file: string) => `@font-face{font-family:"${family}";font-weight:${weight};src:url("fonts/${file}.ttf")}`;
const fonts = [
  font("Plex", 400, "IBMPlexSans_400Regular"),
  font("Plex", 600, "IBMPlexSans_600SemiBold"),
  font("Plex", 700, "IBMPlexSans_700Bold"),
  font("Nastaliq", 400, "NotoNastaliqUrdu_400Regular"),
  font("Nastaliq", 700, "NotoNastaliqUrdu_700Bold"),
  `:root{--font-latin:"Plex";--font-urdu:"Nastaliq"}`,
].join("");

/** How wide the paper prints: in millimetres, and in the printer's dots. */
const rolls = { "80": { width: 72, dots: 576 }, "58": { width: 48, dots: 384 } };
const pixelsPerMm = 96 / 25.4;

const page = (receipt: ReceiptData, business: Business, viewport: string, style: string) =>
  `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="${viewport}"><style>${receiptCss}${fonts}${style}</style></head>` +
  `<body>${renderToStaticMarkup(<Receipt data={receipt} business={business} />)}` +
  `<script>document.fonts.ready.then(()=>{document.title="ready"})</script></body></html>`;

/** To look at. An A4 page is made small enough to be seen whole. */
export const receiptToShow = (receipt: ReceiptData, business: Business) =>
  page(receipt, business, business.receiptSize === "a4" ? "width=800" : "width=device-width", "body{display:flex;justify-content:center;padding:16px;background:#fff}");

/** For Android's print box, on any printer or as a PDF. */
export const receiptToPrint = (receipt: ReceiptData, business: Business) => page(receipt, business, "width=device-width", "");

/** For a receipt printer: exactly as many dots wide as the paper. Null for A4, which such a printer does not have. */
export function receiptForRoll(receipt: ReceiptData, business: Business): { html: string; dots: number } | null {
  if (business.receiptSize === "a4") return null;
  const { width, dots } = rolls[business.receiptSize];
  const zoom = dots / (width * pixelsPerMm) / PixelRatio.get();
  return { html: page(receipt, business, "width=device-width", `body{zoom:${zoom}}`), dots };
}
