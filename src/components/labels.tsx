import JsBarcode from "jsbarcode";
import { isEan13 } from "@/shared/barcode";
import { formatMoney } from "@/shared/money";

export type Label = { name: string; price: number; code: string };
export type LabelPaper = "roll" | "sheet";

/** Price stickers with a barcode, for a roll of 50 × 25 mm labels or an A4 sticker sheet. */
export function Labels({ label, count, paper, shopName }: { label: Label; count: number; paper: LabelPaper; shopName: string }) {
  const isRoll = paper === "roll";
  return (
    <div dir="ltr" className={isRoll ? "" : "grid grid-cols-4"}>
      <style>{isRoll ? "@page { size: 50mm 25mm; margin: 0; }" : "@page { size: A4; margin: 10mm 5mm; }"}</style>
      {Array.from({ length: count }, (_, index) => (
        <LabelPicture key={index} label={label} shopName={shopName} className={isRoll ? "h-[25mm] break-after-page" : "h-[27.7mm]"} />
      ))}
    </div>
  );
}

/** Nastaliq letters hang lower, so an Urdu line needs more height. */
const heightOf = (text: string) => (/[\u0600-\u06ff]/.test(text) ? "leading-[1.7]" : "leading-tight");

export function LabelPicture({ label, shopName, className = "" }: { label: Label; shopName: string; className?: string }) {
  return (
    <div className={`flex w-[50mm] flex-col items-center justify-center overflow-hidden bg-white text-center text-ink ${className}`}>
      <p className={`max-w-[46mm] truncate text-[8px] ${heightOf(shopName)}`}>{shopName}</p>
      <p className={`mb-[0.6mm] max-w-[46mm] truncate text-[10px] font-semibold ${heightOf(label.name)}`}>{label.name}</p>
      <svg
        ref={(svg) => {
          if (svg) JsBarcode(svg, label.code, { format: isEan13(label.code) ? "EAN13" : "CODE128", height: 34, width: 1.4, fontSize: 11, margin: 0, flat: true });
        }}
        className="h-[12mm] max-w-[44mm]"
      />
      <p className="text-[12px] leading-tight font-bold">{formatMoney(label.price)}</p>
    </div>
  );
}
