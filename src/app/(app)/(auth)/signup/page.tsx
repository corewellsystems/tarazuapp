import { useTranslations } from "next-intl";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { signUpIsOpen } from "@/server/sign-up";
import { trialDays } from "@/shared/plans";
import { SignUpForm } from "./sign-up-form";

export default function SignUpPage() {
  const t = useTranslations("Account");
  if (!signUpIsOpen) {
    return (
      <AuthShell title={t("signUp")} text={t("signUpSoon")}>
        <Link href="/login" className="font-semibold underline underline-offset-4">
          {t("signIn")}
        </Link>
      </AuthShell>
    );
  }
  return (
    <AuthShell title={t("signUp")} text={t("signUpText", { days: trialDays })}>
      <SignUpForm />
    </AuthShell>
  );
}
