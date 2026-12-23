"use client";

import { useTranslations } from "next-intl";
import { useShopKinds } from "@/components/auth/shop-kinds";
import { RecordForm } from "@/components/ui/record-form";
import { openFresh } from "@/lib/open-fresh";

export function WelcomeForm() {
  const t = useTranslations("Account");
  return (
    <RecordForm
      path="/api/v1/business"
      submitLabel={t("openShop")}
      initial={{ kind: "general" }}
      fields={[
        { name: "name", label: t("shopName"), required: true },
        { name: "kind", label: t("shopKind"), kind: "select", options: useShopKinds(), required: true },
        { name: "phone", label: t("shopPhone"), kind: "phone", required: true, half: true },
        { name: "city", label: t("city"), required: true, half: true },
      ]}
      onSaved={() => openFresh("/ready")}
    />
  );
}
