"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { AuthForm } from "@/components/auth/auth-form";
import { BotCheck } from "@/components/auth/bot-check";
import { Field } from "@/components/ui/field";
import { authClient } from "@/lib/auth-client";
import { authErrorCode } from "@/logic/auth-errors";

export function SignUpForm() {
  const t = useTranslations("Account");
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);

  async function signUp({ name, email, password }: Record<string, string>) {
    const { error } = await authClient.signUp.email(
      { name: name!, email: email!, password: password! },
      { headers: { "x-captcha-response": token ?? "" } },
    );
    if (error) return authErrorCode(error);
    router.push(`/verify?email=${encodeURIComponent(email!)}`);
  }

  return (
    <>
      <AuthForm submitLabel={t("createAccount")} onSubmit={signUp}>
        <div className="space-y-4">
          <Field label={t("yourName")} name="name" required maxLength={80} autoComplete="name" />
          <Field label={t("email")} name="email" type="email" required dir="ltr" autoComplete="email" />
          <Field label={t("password")} hint={t("passwordHint")} name="password" type="password" required minLength={8} dir="ltr" autoComplete="new-password" />
        </div>
        <BotCheck onToken={setToken} />
      </AuthForm>
      <p className="mt-4 text-sm text-soft">
        {t.rich("agree", {
          terms: (text) => <Link href="/terms" className="underline underline-offset-4">{text}</Link>,
          privacy: (text) => <Link href="/privacy" className="underline underline-offset-4">{text}</Link>,
        })}
      </p>
      <p className="mt-6">
        {t("haveAccount")}{" "}
        <Link href="/login" className="font-semibold underline underline-offset-4">
          {t("signIn")}
        </Link>
      </p>
    </>
  );
}
