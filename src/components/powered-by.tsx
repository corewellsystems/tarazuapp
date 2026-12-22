import Image from "next/image";
import { useTranslations } from "next-intl";

export function PoweredBy() {
  const t = useTranslations("Common");
  return (
    <a
      href="https://www.corewellsystems.com"
      dir="ltr"
      className="inline-flex min-h-12 items-center gap-2 text-sm text-soft hover:text-ink"
    >
      <Image src="/corewell-mark.png" alt="" width={22} height={22} />
      {t("poweredBy")}
    </a>
  );
}
