import type { Business } from "@/server/auth/context";
import { formatMoney, formatQuantity } from "@/shared/money";
import type { ReceiptData } from "./receipt-data";
import { receiptWords } from "./receipt";

export function receiptMessage(data: ReceiptData, business: Business): string {
  const locale = business.receiptLanguage;
  const { say, unit, date } = receiptWords(locale);
  const money = (paisa: number) => formatMoney(paisa, business.grouping);
  const shopName = locale === "ur" ? (business.nameUr ?? business.name) : business.name;
  return [
    `*${shopName}*`,
    `${say("bill")}: ${data.number}`,
    date(data.soldAt),
    "",
    ...data.lines.map((line) => {
      const name = locale === "ur" ? (line.nameUr ?? line.name) : line.name;
      return `${name}, ${formatQuantity(line.quantity)} ${line.pack ?? unit(line.unit)}: ${money(line.gross)}`;
    }),
    "",
    ...(data.discount > 0 ? [`${say("discount")}: ${money(-data.discount)}`] : []),
    `*${say("total")}: ${money(data.grandTotal)}*`,
    ...(data.onKhata > 0 ? [`${say("onKhata")}: ${money(data.onKhata)}`] : []),
    ...(data.khataBalance && data.khataBalance > 0 ? [`${say("balance")}: ${money(data.khataBalance)}`] : []),
    "",
    business.receiptNote ?? say("thanks"),
  ].join("\n");
}

export function reminderMessage(business: Business, party: { name: string; balance: number }): string {
  const { say } = receiptWords(business.receiptLanguage);
  const shopName = business.receiptLanguage === "ur" ? (business.nameUr ?? business.name) : business.name;
  return say("reminder")
    .replace("{name}", party.name)
    .replace("{shop}", shopName)
    .replace("{amount}", formatMoney(party.balance, business.grouping));
}
