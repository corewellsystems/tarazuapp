import { directionOf, type Locale } from "@/i18n/locales";
import { items } from "@/messages/items";
import { receipt as texts } from "@/messages/sale";
import type { Business } from "@/server/auth/context";
import { startOf, writeDate, writeTime } from "@/shared/dates";
import { formatMoney, formatQuantity } from "@/shared/money";
import type { ReceiptData } from "./receipt-data";

export type ReceiptText = keyof typeof texts;

/** Receipt words follow the shop's receipt language, not the screen's. */
export function receiptWords(locale: Locale) {
  const side = locale === "ur" ? 1 : 0;
  return {
    say: (key: ReceiptText) => texts[key][side] as string,
    unit: (unit: string) => {
      const key = `short_${unit}` as keyof typeof items;
      return key in items ? items[key][side] : unit;
    },
    date: (at: string) => `${writeDate(new Date(at), locale)}${side ? "،" : ","} ${writeTime(new Date(at), locale)}`,
    day: (day: string) => writeDate(startOf(day), locale),
  };
}

const papers = {
  "80": { width: "w-[72mm]", text: "text-[12px]", page: "80mm auto", margin: "0" },
  "58": { width: "w-[48mm]", text: "text-[11px]", page: "58mm auto", margin: "0" },
  a4: { width: "w-full max-w-[190mm]", text: "text-[14px]", page: "A4", margin: "12mm" },
};

/**
 * The only receipt in Tarazu. The screen, the printer, old bills and bills made
 * without internet all use it.
 */
export function Receipt({ data, business }: { data: ReceiptData; business: Business }) {
  const locale = business.receiptLanguage;
  const paper = papers[business.receiptSize];
  const { say, unit, date, day } = receiptWords(locale);
  const money = (paisa: number) => <bdi dir="ltr">{formatMoney(paisa, business.grouping)}</bdi>;
  const isWide = business.receiptSize === "a4";
  const shopName = locale === "ur" ? (business.nameUr ?? business.name) : business.name;

  return (
    <div lang={locale} dir={directionOf(locale)} className={`receipt bg-white text-ink ${paper.width} ${paper.text} leading-(--leading-text)`}>
      <style>{`@page { size: ${paper.page}; margin: ${paper.margin}; }`}</style>

      <header className={isWide ? "flex items-start justify-between gap-6 border-b-2 border-ink pb-4" : "text-center"}>
        <div>
          <p className={`${isWide ? "text-[26px]" : "text-[17px]"} leading-(--leading-title) font-bold`}>{shopName}</p>
          <p>{[data.branch.address ?? business.address, business.city].filter(Boolean).join(", ")}</p>
          <p dir="ltr" className={isWide ? "rtl:text-end" : ""}>{data.branch.phone ?? business.phone}</p>
          {business.taxNumber && (
            <p>
              {say("taxNumber")}: <bdi dir="ltr">{business.taxNumber}</bdi>
            </p>
          )}
        </div>
        <dl className={isWide ? "text-end" : "mt-2 border-y border-dashed border-ink py-1 text-start"}>
          <Pair name={say("bill")} value={<bdi dir="ltr" className="font-semibold">{data.number}</bdi>} />
          <Pair name={say("date")} value={date(data.soldAt)} />
          {data.customer && <Pair name={say("customer")} value={data.customer.name} />}
          {data.person && <Pair name={say("servedBy")} value={data.person} />}
        </dl>
      </header>

      {data.isCancelled && <p className="my-2 border-2 border-ink py-1 text-center text-[16px] font-bold">{say("cancelled")}</p>}

      <table className="mt-2 w-full border-collapse">
        <tbody>
          {data.lines.map((line, index) => (
            <tr key={index} className={isWide ? "border-b border-line" : ""}>
              <td className={`pe-2 align-top ${isWide ? "py-2" : "py-0.5"}`}>
                <span className="font-semibold">{locale === "ur" ? (line.nameUr ?? line.name) : line.name}</span>
                <span className="block">
                  <bdi dir="ltr">{formatQuantity(line.quantity)}</bdi> {line.pack ?? unit(line.unit)} × {money(line.unitPrice)}
                </span>
                {line.discount > 0 && (
                  <span className="block">
                    {say("discount")}: {money(-line.discount)}
                  </span>
                )}
              </td>
              <td className={`text-end align-top whitespace-nowrap ${isWide ? "py-2" : "py-0.5"}`}>{money(line.gross)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <dl className={`mt-1 border-t border-dashed border-ink pt-1 ${isWide ? "ms-auto w-72" : ""}`}>
        {data.subtotal !== data.grandTotal && <Pair name={say("subtotal")} value={money(data.subtotal)} />}
        {data.discount > 0 && <Pair name={say("discount")} value={money(-data.discount)} />}
        {data.tax > 0 && <Pair name={say("tax")} value={money(data.tax)} />}
        {data.charges > 0 && <Pair name={say("charges")} value={money(data.charges)} />}
        {data.roundOff !== 0 && <Pair name={say("roundOff")} value={money(data.roundOff)} />}
        <div className="my-1 flex justify-between border-y border-ink py-1 text-[16px] font-bold">
          <dt>{say("total")}</dt>
          <dd>{money(data.grandTotal)}</dd>
        </div>
        {data.payments.map((payment, index) => (
          <Pair key={index} name={payment.method} value={money(payment.amount)} />
        ))}
        {data.change > 0 && <Pair name={say("change")} value={money(data.change)} />}
        {data.onKhata > 0 && <Pair name={say("onKhata")} value={money(data.onKhata)} />}
        {data.customer && data.khataBalance !== null && data.khataBalance > 0 && (
          <Pair name={say("balance")} value={<strong>{money(data.khataBalance)}</strong>} />
        )}
        {data.onKhata > 0 && data.dueOn && <Pair name={say("dueOn")} value={day(data.dueOn)} />}
      </dl>

      {data.note && <p className="mt-2">{data.note}</p>}
      <footer className="mt-2 border-t border-dashed border-ink pt-2 text-center">
        <p>{business.receiptNote ?? say("thanks")}</p>
        {data.isOffline && <p>{say("offline")}</p>}
        <p dir="ltr" className="mt-1 text-[10px]">
          {say("software")}
        </p>
      </footer>
    </div>
  );
}

function Pair({ name, value }: { name: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4">
      <dt>{name}</dt>
      <dd>{value}</dd>
    </div>
  );
}
