"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { renderSVG } from "uqr";
import { Button, LinkButton } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Panel } from "@/components/ui/layout";
import { useToast } from "@/components/ui/toast";
import { authClient } from "@/lib/auth-client";
import { authErrorCode } from "@/logic/auth-errors";
import { AuthForm } from "./auth-form";
import { CodeField } from "./code-field";

/** Turning it on takes three steps: password, scan, then prove the app works. */
export function TwoFactor({ isOn }: { isOn: boolean }) {
  const t = useTranslations("Settings");
  const tAccount = useTranslations("Account");
  const tCommon = useTranslations("Common");
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [setup, setSetup] = useState<{ totpURI: string; backupCodes: string[] } | null>(null);

  function finish() {
    setOpen(false);
    setSetup(null);
    router.refresh();
  }

  async function withPassword({ password }: Record<string, string>) {
    if (isOn) {
      const { error } = await authClient.twoFactor.disable({ password: password! });
      if (error) return authErrorCode(error);
      return finish();
    }
    const { data, error } = await authClient.twoFactor.enable({ password: password! });
    if (error) return authErrorCode(error);
    if (data.method === "totp") setSetup(data);
  }

  async function prove({ code }: Record<string, string>) {
    const { error } = await authClient.twoFactor.verifyTotp({ code: code! });
    if (error) return authErrorCode(error);
    finish();
  }

  return (
    <Panel title={isOn ? t("twoFactorOn") : t("twoFactor")} className="max-w-2xl">
      <div className="p-5">
        <p className="text-soft">{t("twoFactorText")}</p>
        <Button className="mt-4" look={isOn ? "danger" : "second"} onClick={() => setOpen(true)}>
          {isOn ? t("turnOffTwoFactor") : t("turnOnTwoFactor")}
        </Button>
      </div>
      <Dialog open={open} onClose={finish} title={t("twoFactor")}>
        {setup ? (
          <AuthForm key="code" submitLabel={t("turnOnTwoFactor")} onSubmit={prove}>
            <p>{t("scanCode")}</p>
            <div className="mx-auto my-4 w-48" dangerouslySetInnerHTML={{ __html: renderSVG(setup.totpURI) }} />
            <SamePhone totpURI={setup.totpURI} />
            <CodeField />
            <p className="mt-5">{t("backupCodes")}</p>
            <ul dir="ltr" className="mt-2 grid grid-cols-2 gap-1 rounded-xl bg-canvas p-3 text-center font-medium select-all">
              {setup.backupCodes.map((code) => (
                <li key={code}>{code}</li>
              ))}
            </ul>
          </AuthForm>
        ) : (
          <AuthForm key="password" submitLabel={isOn ? t("turnOffTwoFactor") : tCommon("next")} onSubmit={withPassword}>
            <Field label={tAccount("currentPassword")} name="password" type="password" required dir="ltr" autoComplete="current-password" />
          </AuthForm>
        )}
      </Dialog>
    </Panel>
  );
}

/** A phone cannot scan its own screen, so there the code app is opened or given the key. */
function SamePhone({ totpURI }: { totpURI: string }) {
  const t = useTranslations("Settings");
  const toast = useToast();
  const key = new URL(totpURI).searchParams.get("secret")!;
  return (
    <div className="mb-5 hidden pointer-coarse:block">
      <p className="text-soft">{t("scanSamePhone")}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <LinkButton size="small" href={totpURI}>
          {t("openCodeApp")}
        </LinkButton>
        <Button size="small" onClick={() => navigator.clipboard.writeText(key).then(() => toast(t("copied")))}>
          {t("copyKey")}
        </Button>
      </div>
    </div>
  );
}
