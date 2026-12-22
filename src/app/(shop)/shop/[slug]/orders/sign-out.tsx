"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { useSave } from "@/lib/api";

export function CustomerSignOut({ slug }: { slug: string }) {
  const t = useTranslations("Shopfront");
  const { save, isSaving } = useSave();
  return (
    <Button size="small" disabled={isSaving} onClick={() => save("DELETE", `/api/public/stores/${slug}/customer`)}>
      {t("signOut")}
    </Button>
  );
}
