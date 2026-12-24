import { LockSimpleIcon } from "@phosphor-icons/react/ssr";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { LinkButton } from "@/components/ui/button";
import { Panel } from "@/components/ui/layout";
import { can } from "@/server/auth/context";
import { isInApp } from "@/server/in-app";
import { pageContext } from "@/server/page";
import { features, planFor } from "@/shared/plans";

const planNames = { basic: "planBasic", mid: "planMid", pro: "planPro" } as const;

/** Says what a locked feature does, and how to get it. */
export default async function LockedPage({ params }: PageProps<"/app/locked/[feature]">) {
  const { feature: asked } = await params;
  const feature = features.find((one) => one === asked);
  if (!feature) notFound();

  const context = await pageContext();
  const t = await getTranslations("Nav");
  const tSettings = await getTranslations("Settings");
  const plan = tSettings(planNames[planFor(feature)]);

  return (
    <Panel className="mx-auto mt-6 max-w-lg p-8 text-center">
      <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl cream-box">
        <LockSimpleIcon size={30} weight="bold" />
      </span>
      <h1 className="mt-5 text-xl font-semibold">{t("lockedTitle", { feature: t(`feature_${feature}`), plan })}</h1>
      <p className="mt-2 text-soft">{t(`about_${feature}`)}</p>
      {(await isInApp()) ? null : can(context, "billing.manage") ? (
        <LinkButton look="main" href="/app/settings/plan" className="mt-6">
          {t("lockedButton")}
        </LinkButton>
      ) : (
        <p className="mt-6 font-medium">{t("lockedAsk")}</p>
      )}
    </Panel>
  );
}
