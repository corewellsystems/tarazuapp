"use client";

import { useTranslations } from "next-intl";
import { RecordForm } from "@/components/ui/record-form";
import { useToast } from "@/components/ui/toast";

export function PlatformSettingsForm({ saved }: { saved: Record<string, unknown> }) {
  const t = useTranslations("Platform");
  const tCommon = useTranslations("Common");
  const toast = useToast();
  return (
    <RecordForm
      method="PATCH"
      path="/api/platform/settings"
      initial={saved}
      onSaved={() => toast(tCommon("saved"))}
      fields={[
        { name: "whatsapp", label: t("whatsapp"), kind: "code", required: true, half: true },
        { name: "email", label: t("email"), hint: t("emailHint"), kind: "email", required: true, half: true },
        { name: "bankName", label: t("bankName"), required: true, half: true },
        { name: "bankTitle", label: t("bankTitle"), required: true, half: true },
        { name: "bankAccount", label: t("bankAccount"), kind: "code", required: true, half: true },
        { name: "bankIban", label: "IBAN", kind: "code", half: true },
        { name: "bankQr", label: t("bankQr"), hint: t("bankQrHint"), kind: "code" },
        { name: "easypaisa", label: "Easypaisa", kind: "code", half: true },
        { name: "jazzcash", label: "JazzCash", kind: "code", half: true },
      ]}
    />
  );
}
