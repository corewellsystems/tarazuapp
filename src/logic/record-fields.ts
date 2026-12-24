import type { Option } from "@/components/ui/field";
import { amountText, formatQuantity, parseMoney, parseQuantity } from "@/shared/money";

/** What a simple form asks for, and how it is read. The website and the mobile app draw the boxes differently. */

export type Value = string | boolean | string[];
export type Values = Record<string, Value>;

export type FieldSpec = {
  name: string;
  label: string;
  hint?: string;
  required?: boolean;
  /** Takes half the row on wide screens. */
  half?: boolean;
  /** Only shown when this is true. Hidden fields are sent as null. */
  showIf?: (values: Values) => boolean;
} & (
  | { kind?: "text" | "email" | "phone" | "code" | "password" | "date" | "textarea" }
  | { kind: "money" | "quantity" | "percent" | "number" }
  | { kind: "select"; options: Option[] }
  /** Suggests words already used, but takes any. */
  | { kind: "suggest"; suggestions: string[] }
  | { kind: "checks"; options: Option[] }
  | { kind: "toggle" }
  | { kind: "picture" }
);

export const numberKinds = ["money", "quantity", "percent", "number"];
export const leftToRight = ["email", "phone", "code", "password", ...numberKinds];

export function toText(field: FieldSpec, value: unknown): Value {
  if (field.kind === "toggle") return Boolean(value);
  if (field.kind === "checks") return (value as string[] | null) ?? [];
  if (value === null || value === undefined) return "";
  if (field.kind === "money" || field.kind === "percent") return amountText(value as number);
  if (field.kind === "quantity") return formatQuantity(value as number);
  return String(value);
}

/** What was typed, ready to send. Undefined means it is not a valid number. */
function fromText(field: FieldSpec, value: Value): unknown {
  if (typeof value !== "string") return value;
  const text = value.trim();
  if (text === "") return null;
  if (field.kind === "money" || field.kind === "percent") return parseMoney(text) ?? undefined;
  if (field.kind === "quantity") return parseQuantity(text) ?? undefined;
  if (field.kind === "number") return /^\d{1,9}$/.test(text) ? Number(text) : undefined;
  return text;
}

/** A whole simple form: its boxes, what is in them at first, and where it is sent. */
export type RecordSpec = {
  path: string;
  fields: FieldSpec[];
  initial?: Record<string, unknown>;
  /** Adds or changes what is sent. */
  toBody?: (values: Record<string, unknown>) => unknown;
};

/** Gives one of our texts in the reader's language. */
export type Say<Texts> = (key: keyof Texts & string, values?: Record<string, string | number>) => string;

type Read = { body: Record<string, unknown>; problems: Record<string, "amountInvalid" | "required"> };

export const shownFields = (fields: FieldSpec[], values: Values) => fields.filter((field) => !field.showIf || field.showIf(values));

/** Every box, ready to send, and which of them must be fixed first. */
export function readFields(fields: FieldSpec[], values: Values): Read {
  const shown = shownFields(fields, values);
  const read: Read = { body: {}, problems: {} };
  for (const field of fields) {
    const value = shown.includes(field) ? fromText(field, values[field.name]!) : null;
    const isEmpty = value === null || (Array.isArray(value) && value.length === 0);
    if (value === undefined) read.problems[field.name] = "amountInvalid";
    else if (isEmpty && field.required && shown.includes(field)) read.problems[field.name] = "required";
    read.body[field.name] = value;
  }
  return read;
}
