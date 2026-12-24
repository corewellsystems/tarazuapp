import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { AuthShell } from "@/components/auth/auth-shell";
import { BalanceBeam } from "@/components/balance-beam";
import { VisitTracking } from "@/components/site/visit-tracking";
import { LinkButton } from "@/components/ui/button";
import { getContext, type Context } from "@/server/auth/context";
import { trialDays } from "@/shared/plans";

const minute = 60_000;

/** True in the first minutes of the free trial, so that opening this page again later counts nothing. */
function isNewShop({ planKind, planEndsAt }: Context): boolean {
  const started = new Date(planEndsAt).getTime() - trialDays * 24 * 60 * minute;
  return planKind === "trial" && Date.now() - started < 10 * minute;
}

/** Seen once, right after a shop is made. This is where a new shop is counted for our adverts. */
export default async function ReadyPage() {
  const context = await getContext();
  if (!context) redirect("/login");
  if (!isNewShop(context)) redirect("/app");
  const t = await getTranslations("Account");
  return (
    <AuthShell title={t("ready")} text={t("readyText", { days: trialDays })}>
      <BalanceBeam total={1} paid={1} swings className="mx-auto mb-8 w-48 lg:hidden" />
      <LinkButton href="/app" look="main" className="min-h-14 w-full text-lg">
        {t("goToShop")}
      </LinkButton>
      <VisitTracking shopOpened />
    </AuthShell>
  );
}
