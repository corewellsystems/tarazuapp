import { View } from "react-native";
import { useTranslations } from "use-intl";
import { formatQuantity } from "@/shared/money";
import type { Unit } from "@/shared/units";
import { Money, T, ltr } from "./text";

/** "1.5 kg" or "12 pc". A pack shows its own name. */
export function useQuantityText() {
  const t = useTranslations("Items");
  return (value: number, unit: string, { pack, signed }: { pack?: string | null; signed?: boolean } = {}) =>
    `${ltr((signed && value > 0 ? "+" : "") + formatQuantity(value))} ${pack ?? t(`short_${unit as Unit}`)}`;
}

/** A khata balance with words, so nobody has to remember what minus means. */
export function Balance({ paisa, large }: { paisa: number; large?: boolean }) {
  const t = useTranslations("Khata");
  if (paisa === 0) {
    return (
      <T size={14} tone="soft">
        {t("settled")}
      </T>
    );
  }
  const tone = paisa > 0 ? "owed" : "paid";
  return (
    <View style={{ alignItems: "flex-end" }}>
      <Money paisa={Math.abs(paisa)} size={large ? 26 : 16} weight="semibold" tone={tone} />
      <T size={13} tone={tone}>
        {t(paisa > 0 ? "theyOwe" : "youOwe")}
      </T>
    </View>
  );
}
