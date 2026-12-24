"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { callApi, type ApiError } from "@/lib/api";
import { openFresh } from "@/lib/open-fresh";
import { useErrorText } from "@/logic/use-error-text";

export function ReopenButton() {
  const t = useTranslations("Settings");
  const errorText = useErrorText();
  const [isBusy, setBusy] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  async function reopen() {
    setBusy(true);
    const result = await callApi("POST", "/api/v1/business/reopen");
    if (!result.error) return openFresh("/app");
    setError(result.error);
    setBusy(false);
  }

  return (
    <>
      <p className="mt-2 text-soft">{t("reopenText")}</p>
      <Button look="main" className="mt-4 w-full" disabled={isBusy} onClick={reopen}>
        {t("reopen")}
      </Button>
      {error && (
        <p role="alert" className="mt-2 text-owed">
          {errorText(error)}
        </p>
      )}
    </>
  );
}
