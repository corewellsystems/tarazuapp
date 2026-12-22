import { getTranslations } from "next-intl/server";
import { PageHeader, Panel } from "@/components/ui/layout";
import { adminPage } from "@/server/platform/context";
import { readPlatformSettings } from "@/server/platform/services";
import { PlatformSettingsForm } from "./settings-form";

export default async function PlatformSettingsPage() {
  await adminPage();
  const settings = await readPlatformSettings();
  const t = await getTranslations("Platform");
  return (
    <>
      <PageHeader title={t("settings")} text={t("settingsText")} />
      <Panel className="max-w-2xl p-5">
        <PlatformSettingsForm saved={settings} />
      </Panel>
    </>
  );
}
