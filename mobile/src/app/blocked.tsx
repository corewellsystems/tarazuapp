import { useEffect } from "react";
import { useTranslations } from "use-intl";
import { openWhatsapp, useAppInfo } from "~/lib/app-info";
import { keptAnswer } from "~/lib/device";
import { sendWaiting } from "~/lib/outbox";
import { useSession } from "~/lib/session";
import { openLink } from "~/lib/open-link";
import { useErrorText } from "@/logic/use-error-text";
import type { Context } from "@/server/auth/context";
import { Button } from "~/ui/button";
import { WhatsappLogoIcon } from "~/ui/icons";
import { T } from "~/ui/text";
import { Shell } from "~/screens/shell";
import { SignOut } from "~/screens/sign-out";

/** The login works but the shop cannot be opened, or was never loaded on this phone. */
export default function BlockedScreen() {
  const t = useTranslations("Common");
  const tAccount = useTranslations("Account");
  const tPhone = useTranslations("Phone");
  const errorText = useErrorText();
  const { state, load } = useSession();
  const { helpWhatsapp } = useAppInfo();
  const code = state.is === "blocked" ? state.code : "offline";

  // The shop goes on without the app, so bills made before must still reach it.
  useEffect(() => {
    const shop = keptAnswer<Context>("me")?.business;
    if (code === "app_locked" && shop) void sendWaiting(shop.id);
  }, [code]);

  return (
    <Shell title={errorText({ code })}>
      {/* The website's pages finish a new shop, and open a deleted one again. */}
      {code === "no_shop" && <Button look="main" big label={tAccount("welcome")} onPress={() => openLink("/welcome")} />}
      {code === "shop_closed" && <Button look="main" big label={t("more")} onPress={() => openLink("/blocked/shop_closed")} />}
      {code === "app_locked" && <T tone="soft">{tPhone("appLockedText")}</T>}
      {code === "app_locked" && helpWhatsapp && <Button look="main" big icon={WhatsappLogoIcon} label={t("help")} onPress={() => openWhatsapp(helpWhatsapp)} />}
      <Button label={t("tryAgain")} onPress={load} />
      <SignOut />
    </Shell>
  );
}
