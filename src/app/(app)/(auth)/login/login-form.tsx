"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { AuthForm } from "@/components/auth/auth-form";
import { CodeField } from "@/components/auth/code-field";
import { Field } from "@/components/ui/field";
import { authClient, authErrorCode } from "@/lib/auth-client";
import { openFresh } from "@/lib/open-fresh";

/** Owners use an email, staff use a username. One box takes both. */
export function LoginForm({ notice }: { notice: string | null }) {
  const t = useTranslations("Account");
  const router = useRouter();
  const [needsAppCode, setNeedsAppCode] = useState(false);

  async function signIn({ login, password }: Record<string, string>) {
    const who = login!.trim();
    const { data, error } = who.includes("@")
      ? await authClient.signIn.email({ email: who, password: password! })
      : await authClient.signIn.username({ username: who, password: password! });

    if (error?.code === "EMAIL_NOT_VERIFIED") {
      await authClient.emailOtp.sendVerificationOtp({ email: who, type: "email-verification" });
      router.push(`/verify?email=${encodeURIComponent(who)}`);
      return;
    }
    if (error) return authErrorCode(error);
    if (data && "twoFactorRedirect" in data && data.twoFactorRedirect) {
      setNeedsAppCode(true);
      return;
    }
    openFresh("/app");
  }

  async function confirmAppCode({ code }: Record<string, string>) {
    const { error } = await authClient.twoFactor.verifyTotp({ code: code! });
    if (error) return authErrorCode(error);
    openFresh("/app");
  }

  if (needsAppCode) {
    return (
      <AuthForm key="code" submitLabel={t("confirm")} onSubmit={confirmAppCode}>
        <p className="mb-4 text-soft">{t("twoFactorText")}</p>
        <CodeField label={t("twoFactorTitle")} />
      </AuthForm>
    );
  }

  return (
    <>
      <AuthForm key="password" submitLabel={t("signIn")} onSubmit={signIn} notice={notice}>
        <div className="space-y-4">
          <Field label={t("emailOrUsername")} name="login" required dir="ltr" autoComplete="username" autoCapitalize="none" />
          <Field label={t("password")} name="password" type="password" required dir="ltr" autoComplete="current-password" />
        </div>
      </AuthForm>
      <p className="mt-4">
        <Link href="/forgot" className="underline underline-offset-4">
          {t("forgot")}
        </Link>
      </p>
      <p className="mt-6">
        {t("noAccount")}{" "}
        <Link href="/signup" className="font-semibold underline underline-offset-4">
          {t("signUp")}
        </Link>
      </p>
    </>
  );
}
