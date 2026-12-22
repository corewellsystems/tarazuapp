"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { RecordForm } from "@/components/ui/record-form";
import { useToast } from "@/components/ui/toast";

type ColourText = "colour_14683c" | "colour_1d4e89" | "colour_b3261e" | "colour_8a3b12" | "colour_5b3a8c" | "colour_161b1a";

export function StoreForm({ initial, colours }: { initial: Record<string, unknown>; colours: string[] }) {
  const t = useTranslations("Store");
  const tCommon = useTranslations("Common");
  const toast = useToast();
  const router = useRouter();
  return (
    <RecordForm
      path="/api/v1/store"
      initial={initial}
      fields={[
        { name: "isOpen", label: t("isOpen"), hint: t("isOpenHint"), kind: "toggle" },
        { name: "name", label: t("name"), required: true, half: true },
        { name: "slug", label: t("slug"), hint: t("slugHint"), kind: "code", required: true, half: true },
        { name: "whatsapp", label: t("whatsapp"), kind: "phone", required: true, half: true },
        { name: "colour", label: t("colour"), kind: "select", required: true, half: true, options: colours.map((colour) => ({ value: colour, label: t(`colour_${colour.slice(1)}` as ColourText) })) },
        { name: "tagline", label: t("tagline") },
        { name: "logoKey", label: t("logo"), kind: "picture", half: true },
        { name: "bannerKey", label: t("banner"), kind: "picture", half: true },
        { name: "deliveryFee", label: t("deliveryFee"), kind: "money", half: true },
        { name: "freeDeliveryFrom", label: t("freeDeliveryFrom"), kind: "money", half: true },
        { name: "minimumOrder", label: t("minimumOrder"), kind: "money", half: true },
        { name: "about", label: t("about"), kind: "textarea" },
      ]}
      onSaved={() => {
        toast(tCommon("saved"));
        router.push("/app/store/items");
      }}
    />
  );
}
