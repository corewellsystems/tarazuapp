import { useTranslations } from "next-intl";
import { Menu } from "@/components/app/menu";
import { SignOutButton } from "@/components/app/sign-out-button";
import { HelpLink } from "@/components/help-link";
import { PoweredBy } from "@/components/powered-by";
import { Panel } from "@/components/ui/layout";
import { pageContext } from "@/server/page";
import type { Context } from "@/server/auth/context";

export default async function MorePage() {
  return <More context={await pageContext()} />;
}

/** The whole menu, for phones. */
function More({ context }: { context: Context }) {
  const t = useTranslations("Nav");
  return (
    <>
      <h1 className="mb-4 text-2xl font-semibold">{t("more")}</h1>
      <Panel className="p-3">
        <Menu permissions={context.permissions} plan={context.plan} />
        <div className="mt-4 border-t border-line pt-2">
          <HelpLink className="px-3 hover:bg-canvas" />
          <SignOutButton />
        </div>
      </Panel>
      <PoweredBy />
    </>
  );
}
