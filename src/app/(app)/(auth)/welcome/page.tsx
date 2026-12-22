import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { AuthShell } from "@/components/auth/auth-shell";
import { getContext, getLogin } from "@/server/auth/context";
import { WelcomeForm } from "./welcome-form";

/** The last step of signing up: the shop itself. */
export default async function WelcomePage() {
  const login = await getLogin();
  if (!login) redirect("/login");
  if (await getContext()) redirect("/app");
  // Corewell's own people have no shop.
  if (login.user.isPlatformAdmin) redirect("/admin/businesses");
  const t = await getTranslations("Account");
  return (
    <AuthShell title={t("welcome")} text={t("welcomeText")}>
      <WelcomeForm />
    </AuthShell>
  );
}
