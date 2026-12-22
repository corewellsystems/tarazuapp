import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { AuthShell } from "@/components/auth/auth-shell";
import { getLogin } from "@/server/auth/context";
import { LoginForm } from "./login-form";

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  if (await getLogin()) redirect("/app");
  const { reset } = await searchParams;
  const t = await getTranslations("Account");
  return (
    <AuthShell title={t("signInTitle")}>
      <LoginForm notice={reset === undefined ? null : t("resetDone")} />
    </AuthShell>
  );
}
