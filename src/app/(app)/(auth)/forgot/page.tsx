import { useTranslations } from "next-intl";
import { AuthShell } from "@/components/auth/auth-shell";
import { ForgotForm } from "./forgot-form";

export default function ForgotPage() {
  const t = useTranslations("Account");
  return (
    <AuthShell title={t("resetTitle")} text={t("resetText")}>
      <ForgotForm isTesting={!process.env.RESEND_API_KEY} />
      <p className="mt-6 text-sm text-soft">{t("staffForgot")}</p>
    </AuthShell>
  );
}
