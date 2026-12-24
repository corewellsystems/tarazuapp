import { useState } from "react";
import { useTranslations } from "use-intl";
import type { Method } from "@/lib/api";
import { useSave } from "~/lib/use-save";
import { Button } from "./button";
import { Field } from "./field";
import { ErrorNote } from "./layout";
import { Sheet } from "./sheet";
import { T } from "./text";
import { useToast } from "./toast";

type ConfirmSheetProps = {
  open: boolean;
  title: string;
  text: string;
  confirmLabel: string;
  method?: Method;
  path: string;
  body?: Record<string, unknown>;
  onClose: () => void;
  onDone: () => void;
};

/** For things that are hard to undo. Says what will happen first, and asks why. */
export function ConfirmSheet({ open, title, text, confirmLabel, method = "POST", path, body, onClose, onDone }: ConfirmSheetProps) {
  const t = useTranslations("Common");
  const toast = useToast();
  const { save, isSaving, error } = useSave();
  const [reason, setReason] = useState("");

  async function confirm() {
    if (!(await save(method, path, { ...body, reason: reason.trim() || null }))) return;
    toast(t("saved"));
    setReason("");
    onClose();
    onDone();
  }

  return (
    <Sheet open={open} onClose={onClose} title={title}>
      <T>{text}</T>
      <Field label={t("reason")} optionalText={t("optional")} value={reason} onChangeText={setReason} />
      <ErrorNote error={error} />
      <Button look="danger" big label={isSaving ? t("saving") : confirmLabel} disabled={isSaving} onPress={confirm} />
      <Button look="quiet" label={t("goBack")} onPress={onClose} />
    </Sheet>
  );
}
