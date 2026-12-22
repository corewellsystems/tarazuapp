"use client";

import { WhatsappLogoIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/layout";
import { RecordForm } from "@/components/ui/record-form";
import { openWhatsapp } from "@/lib/whatsapp";

type Fresh = { password: string; name: string; phone: string };

/** A new password for a customer of the online store. It is shown once, to send on. */
export function CustomerPassword() {
  const t = useTranslations("Store");
  const [fresh, setFresh] = useState<Fresh | null>(null);
  return (
    <Panel title={t("customerPassword")} className="mt-5 max-w-2xl">
      <div className="p-5">
        <p className="mb-4 text-soft">{t("customerPasswordText")}</p>
        {fresh ? (
          <>
            <p>{t("newPassword", { name: fresh.name })}</p>
            <p dir="ltr" className="mb-4 text-2xl font-bold tabular-nums rtl:text-right">
              {fresh.password}
            </p>
            <Button look="main" onClick={() => openWhatsapp(fresh.phone, t("passwordMessage", { name: fresh.name, password: fresh.password }))}>
              <WhatsappLogoIcon size={20} />
              {t("sendPassword")}
            </Button>
          </>
        ) : (
          <RecordForm
            path="/api/v1/store/customers/password"
            submitLabel={t("makePassword")}
            fields={[{ name: "phone", label: t("customerPhone"), kind: "phone", required: true }]}
            onSaved={(data: Fresh) => setFresh(data)}
          />
        )}
      </div>
    </Panel>
  );
}
