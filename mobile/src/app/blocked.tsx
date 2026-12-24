import { useTranslations } from "use-intl";
import { useSession } from "~/lib/session";
import { openLink } from "~/lib/open-link";
import { useErrorText } from "@/logic/use-error-text";
import { Button } from "~/ui/button";
import { Shell } from "~/screens/shell";
import { SignOut } from "~/screens/sign-out";

/** The login works but the shop cannot be opened, or was never loaded on this phone. */
export default function BlockedScreen() {
  const t = useTranslations("Common");
  const tAccount = useTranslations("Account");
  const errorText = useErrorText();
  const { state, load } = useSession();
  const code = state.is === "blocked" ? state.code : "offline";
  return (
    <Shell title={errorText({ code })}>
      {/* The website's pages finish a new shop, and open a deleted one again. */}
      {code === "no_shop" && <Button look="main" big label={tAccount("welcome")} onPress={() => openLink("/welcome")} />}
      {code === "shop_closed" && <Button look="main" big label={t("more")} onPress={() => openLink("/blocked/shop_closed")} />}
      <Button label={t("tryAgain")} onPress={load} />
      <SignOut />
    </Shell>
  );
}
