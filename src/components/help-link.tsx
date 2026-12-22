import { WhatsappLogoIcon } from "@phosphor-icons/react/ssr";
import { getTranslations } from "next-intl/server";
import { helpWhatsapp } from "@/server/help";

/** Opens a WhatsApp chat with us. Shows nothing until our number is set in the admin panel. */
export async function HelpLink({ className = "" }: { className?: string }) {
  const [t, whatsapp] = await Promise.all([getTranslations("Common"), helpWhatsapp()]);
  if (!whatsapp) return null;
  return (
    <a
      href={`https://wa.me/${whatsapp}`}
      target="_blank"
      rel="noopener"
      className={`flex min-h-11 items-center gap-3 rounded-xl text-soft hover:text-ink ${className}`}
    >
      <WhatsappLogoIcon size={20} className="shrink-0" />
      {t("help")}
    </a>
  );
}
