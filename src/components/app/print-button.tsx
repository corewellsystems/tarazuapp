"use client";

import { PrinterIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

/** Prints the page as it is, without the menu and buttons. */
export function PrintButton() {
  const t = useTranslations("Common");
  return (
    <Button onClick={() => window.print()}>
      <PrinterIcon size={20} />
      {t("print")}
    </Button>
  );
}
