import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/layout";
import type { OrderStatus } from "@/server/services/store";

const tones = { new: "warn", confirmed: "warn", sent: "warn", delivered: "good", cancelled: "bad" } as const;

export function OrderBadge({ status }: { status: OrderStatus }) {
  const t = useTranslations("Shopfront");
  return <Badge tone={tones[status]}>{t(`step_${status}`)}</Badge>;
}
