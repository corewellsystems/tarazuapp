"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { AuthForm } from "@/components/auth/auth-form";
import { CodeField, TestInboxLink } from "@/components/auth/code-field";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { openFresh } from "@/lib/open-fresh";
import { authErrorCode } from "@/logic/auth-errors";

export function VerifyForm({ email, isTesting }: { email: string; isTesting: boolean }) {
  const t = useTranslations("Account");
  const [notice, setNotice] = useState<string | null>(null);

  async function confirm({ code }: Record<string, string>) {
    const { error } = await authClient.emailOtp.verifyEmail({ email, otp: code! });
    if (error) return authErrorCode(error);
    openFresh("/app");
  }

  async function sendAgain() {
    const { error } = await authClient.emailOtp.sendVerificationOtp({ email, type: "email-verification" });
    if (!error) setNotice(t("sentAgain"));
  }

  return (
    <>
      <AuthForm submitLabel={t("confirm")} onSubmit={confirm} notice={notice}>
        <CodeField />
      </AuthForm>
      <Button look="quiet" className="mt-3 w-full" onClick={sendAgain}>
        {t("sendAgain")}
      </Button>
      {isTesting && <TestInboxLink />}
    </>
  );
}
