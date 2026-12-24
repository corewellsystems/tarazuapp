import { useState } from "react";
import { useTranslations } from "use-intl";
import { leftToRight, numberKinds, readFields, shownFields, toText, type FieldSpec, type RecordSpec, type Value, type Values } from "@/logic/record-fields";
import { useSave } from "~/lib/use-save";
import { Button } from "./button";
import { DateField, Field, NumberField, SelectField, SuggestField, ToggleField } from "./field";
import { ErrorNote, Notice } from "./layout";
import { PictureField } from "./picture-field";
import { Sheet } from "./sheet";
import { useToast } from "./toast";

type RecordSheetProps = RecordSpec & {
  open: boolean;
  title: string;
  saveLabel?: string;
  onClose: () => void;
  onSaved: () => void;
  /** Above the boxes. */
  children?: React.ReactNode;
};

/** Every simple form of the app: its boxes come from the same lists as the website's. */
export const RecordSheet = ({ open, ...form }: RecordSheetProps) => open && <RecordForm {...form} />;

function RecordForm({ title, path, fields, initial = {}, toBody, saveLabel, onClose, onSaved, children }: Omit<RecordSheetProps, "open">) {
  const t = useTranslations("Common");
  const tErrors = useTranslations("Errors");
  const toast = useToast();
  const { save, isSaving, error } = useSave();
  const [values, setValues] = useState<Values>(() => Object.fromEntries(fields.map((field) => [field.name, toText(field, initial[field.name])])));
  const [wrong, setWrong] = useState<Record<string, "amountInvalid" | "required">>({});

  async function submit() {
    const { body, problems } = readFields(fields, values);
    setWrong(problems);
    if (Object.keys(problems).length > 0) return;
    if (!(await save("POST", path, toBody ? toBody(body) : body))) return;
    toast(t("saved"));
    onClose();
    onSaved();
  }

  const shown = shownFields(fields, values);

  return (
    <Sheet
      open
      onClose={onClose}
      title={title}
      footer={
        <>
          {/* The marked box may be out of sight on a long form. */}
          {shown.some((field) => wrong[field.name]) && <Notice tone="bad">{tErrors("invalid")}</Notice>}
          <ErrorNote error={error} />
          <Button look="main" big label={isSaving ? t("saving") : (saveLabel ?? t("save"))} disabled={isSaving} onPress={submit} />
        </>
      }
    >
      {children}
      {shown.map((field) => {
        const problem = wrong[field.name] ?? (error?.fields?.includes(field.name) ? "fieldInvalid" : undefined);
        return (
          <RecordField
            key={field.name}
            field={field}
            value={values[field.name]!}
            error={problem && tErrors(problem)}
            onChange={(value) => setValues((old) => ({ ...old, [field.name]: value }))}
          />
        );
      })}
    </Sheet>
  );
}

function RecordField({ field, value, error, onChange }: { field: FieldSpec; value: Value; error?: string; onChange: (value: Value) => void }) {
  const t = useTranslations("Common");
  const frame = { label: field.label, hint: field.hint, error, optionalText: field.required ? undefined : t("optional") };
  const text = String(value);
  if (field.kind === "toggle") return <ToggleField label={field.label} hint={field.hint} value={Boolean(value)} onChange={onChange} />;
  if (field.kind === "select") return <SelectField {...frame} value={text} options={field.options} emptyLabel={field.required ? undefined : t("none")} onChange={onChange} />;
  if (field.kind === "suggest") return <SuggestField {...frame} value={text} suggestions={field.suggestions} onChangeText={onChange} />;
  if (field.kind === "date") return <DateField {...frame} value={text} canClear={!field.required} onChange={onChange} />;
  if (field.kind === "picture") return <PictureField label={field.label} value={text || null} onChange={(key) => onChange(key ?? "")} />;
  if (numberKinds.includes(field.kind ?? "")) return <NumberField {...frame} value={text} onChangeText={onChange} />;
  return (
    <Field
      {...frame}
      value={text}
      onChangeText={onChange}
      isLtr={leftToRight.includes(field.kind ?? "")}
      keyboardType={field.kind === "phone" ? "phone-pad" : field.kind === "email" ? "email-address" : "default"}
      multiline={field.kind === "textarea"}
    />
  );
}
