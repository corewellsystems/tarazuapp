import { useTranslations } from "use-intl";
import { openWhatsapp } from "~/lib/app-info";
import { Button } from "~/ui/button";
import { WhatsappLogoIcon } from "~/ui/icons";
import { T } from "~/ui/text";
import { Shell } from "./shell";

/** The server no longer understands this version, so nothing else may open. */
export function OldApp({ helpWhatsapp }: { helpWhatsapp: string | null }) {
  const t = useTranslations("Phone");
  const tCommon = useTranslations("Common");
  return (
    <Shell title={t("oldAppTitle")}>
      <T tone="soft">{t("oldAppText")}</T>
      {helpWhatsapp && <Button look="main" big icon={WhatsappLogoIcon} label={tCommon("help")} onPress={() => openWhatsapp(helpWhatsapp)} />}
    </Shell>
  );
}
