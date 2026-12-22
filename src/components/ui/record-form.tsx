"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { amountText, formatQuantity, parseMoney, parseQuantity } from "@/shared/money";
import { useErrorText, useSave, type Method } from "@/lib/api";
import { Button } from "./button";
import { Dialog } from "./dialog";
import { Field, SelectField, TextareaField, ToggleField, type Option } from "./field";
import { PictureField } from "./picture-field";
import { useToast } from "./toast";

type Value = string | boolean | string[];
type Values = Record<string, Value>;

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

export type RecordFormProps = {
  fields: FieldSpec[];
  /** Saved values, as they came from the server. */
  initial?: Record<string, unknown>;
  method?: Method;
  path: string;
  /** Adds or changes what is sent. */
  toBody?: (values: Record<string, unknown>) => unknown;
  submitLabel?: string;
  /** Gets the server's answer, and what was typed. */
  onSaved?: (data: never, values: Record<string, unknown>) => void;
  children?: React.ReactNode;
};

const numberKinds = ["money", "quantity", "percent", "number"];
const leftToRight = ["email", "phone", "code", "password", ...numberKinds];

function toText(field: FieldSpec, value: unknown): Value {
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

/**
 * Every simple form in the app. It reads money and quantities with the money
 * module, marks wrong boxes, and shows the server's answer in words.
 */
export function RecordForm(props: RecordFormProps) {
  const { fields, initial = {}, method = "POST", path, toBody, submitLabel, onSaved, children } = props;
  const t = useTranslations("Common");
  const tError = useTranslations("Errors");
  const errorText = useErrorText();
  const { save, isSaving, error, setError } = useSave<never>();
  const [values, setValues] = useState<Values>(() =>
    Object.fromEntries(fields.map((field) => [field.name, toText(field, initial[field.name])])),
  );
  const [wrong, setWrong] = useState<Record<string, string>>({});

  const shown = fields.filter((field) => !field.showIf || field.showIf(values));

  function change(name: string, value: Value) {
    setValues((old) => ({ ...old, [name]: value }));
    setWrong((old) => {
      const rest = { ...old };
      delete rest[name];
      return rest;
    });
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const body: Record<string, unknown> = {};
    const problems: Record<string, string> = {};
    for (const field of fields) {
      const value = shown.includes(field) ? fromText(field, values[field.name]!) : null;
      const isEmpty = value === null || (Array.isArray(value) && value.length === 0);
      if (value === undefined) problems[field.name] = tError("amountInvalid");
      else if (isEmpty && field.required && shown.includes(field)) problems[field.name] = tError("required");
      body[field.name] = value;
    }
    setWrong(problems);
    if (Object.keys(problems).length > 0) return setError({ code: "invalid" });

    const data = await save(method, path, toBody ? toBody(body) : body);
    if (data !== null) onSaved?.(data, body);
  }

  function problemWith(field: FieldSpec): string | undefined {
    const fromServer = error?.fields?.some((path) => path === field.name || path.startsWith(`${field.name}.`));
    return wrong[field.name] ?? (fromServer ? tError("fieldInvalid") : undefined);
  }

  return (
    <form onSubmit={submit} noValidate>
      <div className="grid grid-cols-2 gap-x-4 gap-y-4">
        {shown.map((field) => {
          const value = values[field.name]!;
          const frame = {
            label: field.label,
            hint: field.hint,
            error: problemWith(field),
            optionalText: field.required || field.kind === "toggle" ? undefined : t("optional"),
            className: field.half ? "col-span-2 sm:col-span-1" : "col-span-2",
          };
          const text = value as string;
          const onText = (event: { target: { value: string } }) => change(field.name, event.target.value);

          if (field.kind === "toggle") {
            return (
              <ToggleField key={field.name} label={field.label} hint={field.hint} className={frame.className} checked={value as boolean} onChange={(checked) => change(field.name, checked)} />
            );
          }
          if (field.kind === "checks") {
            const picked = value as string[];
            return (
              <fieldset key={field.name} className={frame.className}>
                <legend className="mb-1 font-medium">{field.label}</legend>
                {frame.error && <p className="text-sm text-owed">{frame.error}</p>}
                <div className="grid gap-x-4 sm:grid-cols-2">
                  {field.options.map((option) => (
                    <label key={option.value} className="flex min-h-11 cursor-pointer items-center gap-3">
                      <input
                        type="checkbox"
                        className="h-5 w-5 accent-ink"
                        checked={picked.includes(option.value)}
                        onChange={(event) =>
                          change(field.name, event.target.checked ? [...picked, option.value] : picked.filter((one) => one !== option.value))
                        }
                      />
                      {option.label}
                    </label>
                  ))}
                </div>
              </fieldset>
            );
          }
          if (field.kind === "picture") {
            return <PictureField key={field.name} {...frame} value={text || null} onChange={(key) => change(field.name, key ?? "")} />;
          }
          if (field.kind === "select") {
            return (
              <SelectField key={field.name} {...frame} value={text} onChange={onText} options={field.options} emptyLabel={field.required && text ? undefined : t("choose")} />
            );
          }
          if (field.kind === "textarea") return <TextareaField key={field.name} {...frame} value={text} onChange={onText} />;
          if (field.kind === "suggest") {
            const listId = `suggest-${field.name}`;
            return (
              <div key={field.name} className={frame.className}>
                <Field {...frame} className="" value={text} onChange={onText} list={listId} autoComplete="off" />
                <datalist id={listId}>
                  {field.suggestions.map((suggestion) => (
                    <option key={suggestion} value={suggestion} />
                  ))}
                </datalist>
              </div>
            );
          }
          return (
            <Field
              key={field.name}
              {...frame}
              value={text}
              onChange={onText}
              type={field.kind === "password" || field.kind === "date" || field.kind === "email" ? field.kind : "text"}
              inputMode={field.kind === "phone" ? "tel" : numberKinds.includes(field.kind ?? "") ? "decimal" : undefined}
              dir={leftToRight.includes(field.kind ?? "") ? "ltr" : undefined}
              autoComplete={field.kind === "password" ? "new-password" : "off"}
            />
          );
        })}
      </div>
      {children}
      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-owed-tint px-4 py-2.5 text-owed">
          {errorText(error)}
        </p>
      )}
      <Button type="submit" look="main" disabled={isSaving} className="mt-5 w-full">
        {isSaving ? t("saving") : (submitLabel ?? t("save"))}
      </Button>
    </form>
  );
}

type RecordDialogProps = RecordFormProps & {
  title: string;
  /** What the button that opens it shows. */
  button: React.ReactNode;
  buttonProps?: React.ComponentProps<typeof Button>;
  size?: "normal" | "wide";
};

/** A button that opens a form. It closes and says "Saved" when done. */
export function RecordDialog({ title, button, buttonProps, size, onSaved, ...form }: RecordDialogProps) {
  const t = useTranslations("Common");
  const toast = useToast();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button {...buttonProps} onClick={() => setOpen(true)}>
        {button}
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} title={title} size={size}>
        <RecordForm
          {...form}
          onSaved={(data, values) => {
            setOpen(false);
            toast(t("saved"));
            onSaved?.(data, values);
          }}
        />
      </Dialog>
    </>
  );
}
