"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { useSave, type Method } from "@/lib/api";
import { leftToRight, numberKinds, readFields, shownFields, toText, type FieldSpec, type Value, type Values } from "@/logic/record-fields";
import { useErrorText } from "@/logic/use-error-text";
import { Button } from "./button";
import { Dialog } from "./dialog";
import { Field, SelectField, TextareaField, ToggleField } from "./field";
import { PictureField } from "./picture-field";
import { useToast } from "./toast";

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
  const [wrong, setWrong] = useState<Record<string, "amountInvalid" | "required">>({});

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
    const { body, problems } = readFields(fields, values);
    setWrong(problems);
    if (Object.keys(problems).length > 0) return setError({ code: "invalid" });

    const data = await save(method, path, toBody ? toBody(body) : body);
    if (data !== null) onSaved?.(data, body);
  }

  function problemWith(field: FieldSpec): string | undefined {
    const fromServer = error?.fields?.some((path) => path === field.name || path.startsWith(`${field.name}.`));
    const problem = wrong[field.name] ?? (fromServer ? "fieldInvalid" : undefined);
    return problem && tError(problem);
  }

  return (
    <form onSubmit={submit} noValidate>
      <div className="grid grid-cols-2 gap-x-4 gap-y-4">
        {shownFields(fields, values).map((field) => {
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
