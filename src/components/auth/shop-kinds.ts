import { useTranslations } from "next-intl";
import { shopKinds } from "@/shared/shop-kinds";

/** The types of shop, in the person's language. */
export function useShopKinds() {
  const t = useTranslations("Account");
  return shopKinds.map((kind) => ({ value: kind, label: t(`kind_${kind}`) }));
}
