import { useTranslations } from "next-intl";
import { formatQuantity } from "@/shared/money";
import type { Unit } from "@/shared/units";

/** "1.5 kg" or "12 pc". A pack shows its own name. */
export function Quantity({ value, unit, pack, signed = false }: { value: number; unit: string; pack?: string | null; signed?: boolean }) {
  const t = useTranslations("Items");
  return (
    <span className="whitespace-nowrap tabular-nums">
      <bdi dir="ltr">
        {signed && value > 0 ? "+" : ""}
        {formatQuantity(value)}
      </bdi>{" "}
      <span className="text-sm text-soft">{pack ?? t(`short_${unit as Unit}`)}</span>
    </span>
  );
}
