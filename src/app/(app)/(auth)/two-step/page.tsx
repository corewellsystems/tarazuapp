import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { AuthShell } from "@/components/auth/auth-shell";
import { TwoFactor } from "@/components/auth/two-factor";
import { getLogin } from "@/server/auth/context";

/** Corewell's own people must turn this on before the admin panel opens. They have no shop settings page. */
export default async function TwoStepPage() {
  const login = await getLogin();
  if (!login) redirect("/login");
  if (!login.user.isPlatformAdmin) redirect("/app");
  if (login.user.twoFactorEnabled) redirect("/admin/businesses");
  const t = await getTranslations("Platform");
  return (
    <AuthShell title={t("title")} text={t("twoFactorNeeded")}>
      <TwoFactor isOn={false} />
    </AuthShell>
  );
}
