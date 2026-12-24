"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { AuthForm } from "@/components/auth/auth-form";
import { BotCheck } from "@/components/auth/bot-check";
import { CodeField, TestInboxLink } from "@/components/auth/code-field";
import { Field } from "@/components/ui/field";
import { authClient } from "@/lib/auth-client";
import { authErrorCode } from "@/logic/auth-errors";

export function ForgotForm({ isTesting }: { isTesting: boolean }) {
  const t = useTranslations("Account");
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);

  async function sendCode(values: Record<string, string>) {
    const { error } = await authClient.emailOtp.requestPasswordReset(
      { email: values.email! },
      { headers: { "x-captcha-response": token ?? "" } },
    );
    if (error) return authErrorCode(error);
    setEmail(values.email!);
  }

  async function setPassword({ code, password }: Record<string, string>) {
    const { error } = await authClient.emailOtp.resetPassword({ email: email!, otp: code!, password: password! });
    if (error) return authErrorCode(error);
    router.push("/login?reset");
  }

  if (!email) {
    return (
      <AuthForm key="email" submitLabel={t("sendCode")} onSubmit={sendCode}>
        <Field label={t("email")} name="email" type="email" required dir="ltr" autoComplete="email" />
        <BotCheck onToken={setToken} />
      </AuthForm>
    );
  }
  return (
    <>
      <AuthForm key="code" submitLabel={t("confirm")} onSubmit={setPassword}>
        <div className="space-y-4">
          <p className="text-soft">{t("checkEmailText", { email })}</p>
          <CodeField />
          <Field label={t("newPassword")} hint={t("passwordHint")} name="password" type="password" required minLength={8} dir="ltr" autoComplete="new-password" />
        </div>
      </AuthForm>
      {isTesting && <TestInboxLink />}
    </>
  );
}
