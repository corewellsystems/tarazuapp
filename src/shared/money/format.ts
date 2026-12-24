import type { Discount } from "./bill.ts";
import type { Paisa, Thousandths } from "./math.ts";

export type Grouping = "thousand" | "lakh";

const groupers = {
  thousand: new Intl.NumberFormat("en-US"), // 125,000
  lakh: new Intl.NumberFormat("en-IN"), // 1,25,000
};

/** 125050 becomes "Rs 1,250.50", and 125000 becomes "Rs 1,250". */
export function formatMoney(paisa: number, grouping: Grouping = "thousand"): string {
  const size = Math.abs(paisa);
  const rupees = groupers[grouping].format(Math.floor(size / 100));
  const rest = size % 100;
  const decimals = rest === 0 ? "" : `.${String(rest).padStart(2, "0")}`;
  return `${paisa < 0 ? "-" : ""}Rs ${rupees}${decimals}`;
}

/** 125050 becomes "1250.50", for a box where someone types an amount. */
export function amountText(paisa: Paisa): string {
  const rest = paisa % 100;
  return `${Math.floor(paisa / 100)}${rest === 0 ? "" : `.${String(rest).padStart(2, "0")}`}`;
}

/** A discount the way someone types it: "50" rupees, or "5%". */
export function discountText(discount: Discount | null): string {
  if (!discount) return "";
  return discount.kind === "amount" ? amountText(discount.amount) : `${amountText(discount.rate)}%`;
}

/** 1500 becomes "1.5", and 2000 becomes "2". */
export function formatQuantity(quantity: Thousandths): string {
  return String(quantity / 1000);
}

/** What someone typed, such as "1,250.50" or "۱۲۵۰", as paisa. Null if it is not an amount. */
export function parseMoney(text: string): Paisa | null {
  return parseWhole(text, 2);
}

/** What someone typed, such as "1.5", as thousandths. Null if it is not a quantity. */
export function parseQuantity(text: string): Thousandths | null {
  return parseWhole(text, 3);
}

/** "50" is Rs 50 off and "5%" is 5 percent off. Undefined if it is neither. */
export function parseDiscount(text: string): Discount | null | undefined {
  const plain = text.trim();
  if (plain === "") return null;
  const isPercent = /[%٪]$/.test(plain);
  const value = parseMoney(plain.replace(/[%٪]$/, ""));
  if (value === null || (isPercent && value > 10_000)) return undefined;
  return isPercent ? { kind: "percent", rate: value } : { kind: "amount", amount: value };
}

function parseWhole(text: string, places: number): number | null {
  const plain = text
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/٫/g, ".")
    .replace(/[,٬\s]/g, "");
  const match = /^(\d+)(?:\.(\d*))?$/.exec(plain);
  if (!match) return null;
  const decimals = match[2] ?? "";
  if (decimals.length > places) return null;
  const value = Number(match[1] + decimals.padEnd(places, "0"));
  return Number.isSafeInteger(value) ? value : null;
}
