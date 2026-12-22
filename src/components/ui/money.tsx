import { formatMoney } from "@/shared/money";

/** An amount. Always reads left to right, even inside Urdu text. Works on the server and in the browser. */
export function Money({ paisa, className = "" }: { paisa: number; className?: string }) {
  return (
    <bdi dir="ltr" className={`whitespace-nowrap tabular-nums ${className}`}>
      {formatMoney(paisa)}
    </bdi>
  );
}
