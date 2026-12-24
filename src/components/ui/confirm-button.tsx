"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { useSave, type Method } from "@/lib/api";
import { useErrorText } from "@/logic/use-error-text";
import { Button } from "./button";
import { Dialog } from "./dialog";
import { Field } from "./field";
import { useToast } from "./toast";

type ConfirmButtonProps = {
  /** What the button shows. */
  children: React.ReactNode;
  title: string;
  text: string;
  confirmLabel: string;
  method?: Method;
  path: string;
  body?: Record<string, unknown>;
  /** Asks why, and sends it as "reason". */
  asksReason?: boolean;
  doneText?: string;
  onDone?: () => void;
} & Pick<React.ComponentProps<typeof Button>, "look" | "size" | "className" | "disabled">;

/** For things that are hard to undo. Says what will happen before doing it. */
export function ConfirmButton(props: ConfirmButtonProps) {
  const { children, title, text, confirmLabel, method = "POST", path, body, asksReason, doneText, onDone, ...button } = props;
  const t = useTranslations("Common");
  const errorText = useErrorText();
  const toast = useToast();
  const { save, isSaving, error } = useSave();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");

  async function confirm() {
    const done = await save(method, path, asksReason ? { ...body, reason: reason.trim() || null } : body);
    if (done === null) return;
    setOpen(false);
    toast(doneText ?? t("saved"));
    onDone?.();
  }

  return (
    <>
      <Button look="danger" {...button} onClick={() => setOpen(true)}>
        {children}
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} title={title}>
        <p>{text}</p>
        {asksReason && (
          <Field className="mt-4" label={t("reason")} optionalText={t("optional")} value={reason} onChange={(event) => setReason(event.target.value)} />
        )}
        {error && (
          <p role="alert" className="mt-4 rounded-xl bg-owed-tint px-4 py-2.5 text-owed">
            {errorText(error)}
          </p>
        )}
        <div className="mt-5 flex flex-wrap justify-end gap-3">
          <Button onClick={() => setOpen(false)}>{t("goBack")}</Button>
          <Button look="danger" disabled={isSaving} onClick={confirm}>
            {isSaving ? t("saving") : confirmLabel}
          </Button>
        </div>
      </Dialog>
    </>
  );
}
