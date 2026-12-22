"use client";

import { ArrowSquareOutIcon, CopyIcon, WhatsappLogoIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { Button, LinkButton } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { openWhatsapp } from "@/lib/whatsapp";

/** Opens the store, or gives its address to customers. */
export function StoreLinks({ slug, name }: { slug: string; name: string }) {
  const t = useTranslations("Store");
  const toast = useToast();
  const address = () => `${window.location.origin}/shop/${slug}`;

  async function copy() {
    await navigator.clipboard.writeText(address());
    toast(t("copied"));
  }

  return (
    <>
      <Button onClick={copy}>
        <CopyIcon size={20} />
        {t("copy")}
      </Button>
      <Button onClick={() => openWhatsapp(null, `${name}\n${address()}`)}>
        <WhatsappLogoIcon size={20} />
        {t("share")}
      </Button>
      <LinkButton href={`/shop/${slug}`} target="_blank" look="dark">
        <ArrowSquareOutIcon size={20} className="rtl:-scale-x-100" />
        {t("see")}
      </LinkButton>
    </>
  );
}
