import { useTranslations } from "next-intl";
import { headers } from "next/headers";
import { Panel } from "@/components/ui/layout";
import { auth } from "@/server/auth/auth";
import { getLogin } from "@/server/auth/context";
import { pageContext } from "@/server/page";
import { appMark } from "@/shared/mobile-app";
import { AccountSettings } from "./account-settings";
import { CloseShop } from "./close-shop";

export default async function AccountPage() {
  const context = await pageContext();
  // Everyone in a demo shop shares one login, so nobody is shown the others' devices.
  if (context.business.isDemo) return <DemoAccount name={context.user.name} />;
  const login = await getLogin();
  const isOwner = context.role === "owner";
  const sessions = await auth.api.listSessions({ headers: await headers() });

  return (
    <>
      <AccountSettings
        user={context.user}
        hasTwoFactor={Boolean(login?.user.twoFactorEnabled)}
        devices={sessions.map((session) => ({
          id: session.id,
          token: session.token,
          browser: describe(session.userAgent),
          lastUsed: session.updatedAt.toISOString(),
          isThisOne: session.id === login?.session.id,
        }))}
      />
      {isOwner && <CloseShop name={context.business.name} />}
    </>
  );
}

function DemoAccount({ name }: { name: string }) {
  const t = useTranslations("Settings");
  return (
    <Panel title={t("account")} className="max-w-2xl">
      <div className="p-5">
        <p className="font-semibold">{name}</p>
        <p className="mt-1 text-soft">{t("demoAccount")}</p>
      </div>
    </Panel>
  );
}

/** "Chrome on Windows" from the long text browsers send. */
function describe(userAgent: string | null | undefined): string {
  const text = userAgent ?? "";
  if (text.includes(appMark)) return "Tarazu app, Android";
  const find = (names: [RegExp, string][]) => names.find(([pattern]) => pattern.test(text))?.[1];
  const browser = find([[/Edg/, "Edge"], [/OPR/, "Opera"], [/Firefox/, "Firefox"], [/Chrome/, "Chrome"], [/Safari/, "Safari"]]);
  const system = find([[/Android/, "Android"], [/iPhone|iPad/, "iPhone"], [/Windows/, "Windows"], [/Mac/, "Mac"], [/Linux/, "Linux"]]);
  return [browser, system].filter(Boolean).join(", ") || "?";
}
