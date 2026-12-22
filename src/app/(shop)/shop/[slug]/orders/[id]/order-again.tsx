"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import type { PublicOrder } from "@/server/services/store";
import { saveCounts } from "../../basket-memory";

/** Fills the basket with the same items, at today's prices. */
export function OrderAgain({ slug, lines }: { slug: string; lines: PublicOrder["lines"] }) {
  const t = useTranslations("Shopfront");
  const router = useRouter();
  return (
    <Button
      onClick={() => {
        saveCounts(slug, Object.fromEntries(lines.map((line) => [line.itemId, line.quantity / 1000])));
        router.push(`/shop/${slug}`);
      }}
    >
      {t("orderAgain")}
    </Button>
  );
}
