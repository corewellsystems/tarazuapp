"use client";

import { useTranslations } from "next-intl";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { RecordDialog } from "@/components/ui/record-form";

export function BusinessActions({ business }: { business: { id: string; name: string; suspended: boolean } }) {
  const t = useTranslations("Platform");
  const tSettings = useTranslations("Settings");
  return (
    <div className="flex justify-end gap-2">
      <RecordDialog
        title={`${t("giveDays")}: ${business.name}`}
        button={t("giveDays")}
        buttonProps={{ size: "small" }}
        path={`/api/platform/businesses/${business.id}/days`}
        initial={{ plan: "pro", days: 7, withApp: true }}
        toBody={(values) => (values.plan === "app" ? { ...values, plan: null, withApp: true } : values)}
        fields={[
          {
            name: "plan",
            label: t("plan"),
            kind: "select",
            required: true,
            half: true,
            options: [
              { value: "basic", label: tSettings("planBasic") },
              { value: "mid", label: tSettings("planMid") },
              { value: "pro", label: tSettings("planPro") },
              { value: "app", label: t("onlyApp") },
            ],
          },
          { name: "days", label: t("days"), kind: "number", required: true, half: true },
          { name: "withApp", label: tSettings("mobileApp"), kind: "toggle", showIf: (values) => values.plan !== "app" },
        ]}
      />
      <ConfirmButton
        size="small"
        look={business.suspended ? "second" : "danger"}
        title={business.suspended ? `${t("resume")}: ${business.name}` : t("suspendTitle", { name: business.name })}
        text={t(business.suspended ? "resumeText" : "suspendText")}
        confirmLabel={t(business.suspended ? "resume" : "suspend")}
        path={`/api/platform/businesses/${business.id}/suspend`}
        body={{ suspended: !business.suspended }}
      >
        {t(business.suspended ? "resume" : "suspend")}
      </ConfirmButton>
    </div>
  );
}
