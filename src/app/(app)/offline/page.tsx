import { WifiSlashIcon } from "@phosphor-icons/react/ssr";
import { useTranslations } from "next-intl";

/** Kept on the device, and shown when a page other than the sale screen is opened without internet. */
export default function OfflinePage() {
  const t = useTranslations("Offline");
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-5 text-center">
      <WifiSlashIcon size={48} />
      <h1 className="mt-4 text-2xl font-semibold">{t("pageTitle")}</h1>
      <p className="mt-2 text-lg text-soft">{t("pageText")}</p>
      {/* A full page load, so that the kept copy opens. */}
      <a href="/app/sell" className="mt-6 inline-flex min-h-14 items-center rounded-xl bg-brass px-7 text-lg font-semibold hover:bg-brass-deep">
        {t("openSale")}
      </a>
    </main>
  );
}
