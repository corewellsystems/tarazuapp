"use client";

import { WarningIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { Button, LinkButton } from "@/components/ui/button";

/** Shown in place of a page that failed. The menu stays, so nobody is stuck. */
export default function PageError({ error }: { error: Error & { digest?: string } }) {
  const t = useTranslations("Common");
  return (
    <div role="alert" className="mx-auto flex max-w-md flex-col items-center py-16 text-center">
      <WarningIcon size={44} className="text-owed" />
      <h1 className="mt-3 text-2xl font-semibold">{t("somethingWrong")}</h1>
      <p className="mt-1 text-soft">{t("somethingWrongText")}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <LinkButton href="/app">{t("goHome")}</LinkButton>
        <Button look="main" onClick={() => window.location.reload()}>
          {t("tryAgain")}
        </Button>
      </div>
      {error.digest && (
        <p dir="ltr" className="mt-6 text-sm text-soft">
          {error.digest}
        </p>
      )}
    </div>
  );
}
