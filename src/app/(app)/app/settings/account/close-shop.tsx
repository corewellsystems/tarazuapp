"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { AuthForm } from "@/components/auth/auth-form";
import { Button, LinkButton } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Panel } from "@/components/ui/layout";
import { callApi } from "@/lib/api";
import { openFresh } from "@/lib/open-fresh";
import { daysToReopen } from "@/shared/close-shop";

/** The owner deletes the shop and every login in it. It can be undone for 30 days. */
export function CloseShop({ name }: { name: string }) {
  const t = useTranslations("Settings");
  const tAccount = useTranslations("Account");
  const [open, setOpen] = useState(false);

  async function close({ password }: Record<string, string>) {
    const { error } = await callApi("POST", "/api/v1/business/close", { password });
    if (error) return error.code;
    openFresh("/blocked/shop_closed");
  }

  return (
    <Panel title={t("closeShop")} className="max-w-2xl">
      <div className="p-5">
        <p className="text-soft">{t("closeShopText", { days: daysToReopen })}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <LinkButton href="/app/reports">{t("closeShopExport")}</LinkButton>
          <Button look="danger" onClick={() => setOpen(true)}>
            {t("closeShop")}
          </Button>
        </div>
      </div>
      <Dialog open={open} onClose={() => setOpen(false)} title={t("closeShopSure", { name })}>
        <p className="mb-4">{t("closeShopWarn", { days: daysToReopen })}</p>
        <AuthForm submitLabel={t("closeShopButton")} onSubmit={close}>
          <Field label={tAccount("currentPassword")} name="password" type="password" required dir="ltr" autoComplete="current-password" />
        </AuthForm>
      </Dialog>
    </Panel>
  );
}
