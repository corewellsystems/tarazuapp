import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { AuthShell } from "@/components/auth/auth-shell";
import { VerifyForm } from "./verify-form";

export default async function VerifyPage({ searchParams }: PageProps<"/verify">) {
  const { email } = await searchParams;
  if (typeof email !== "string") redirect("/signup");
  const t = await getTranslations("Account");
  return (
    <AuthShell title={t("checkEmail")} text={t("checkEmailText", { email })}>
      <VerifyForm email={email} isTesting={!process.env.RESEND_API_KEY} />
    </AuthShell>
  );
}
