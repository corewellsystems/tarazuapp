import { ReceiptIcon } from "@phosphor-icons/react/ssr";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { LanguageSwitch } from "@/components/language-switch";
import type { PublicStore } from "@/server/services/store";

type ShopHeaderProps = { store: Pick<PublicStore, "slug" | "name" | "tagline" | "hasLogo">; customerName: string | null };

/** The shop's own name and colour at the top of every page of its store. */
export function ShopHeader({ store, customerName }: ShopHeaderProps) {
  const t = useTranslations("Shopfront");
  return (
    <header className="bg-(--shop) text-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 md:px-6">
        <Link href={`/shop/${store.slug}`} className="flex min-w-0 flex-1 basis-52 items-center gap-3">
          {store.hasLogo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={`/api/public/stores/${store.slug}/pictures/logo`} alt="" className="h-12 w-12 shrink-0 rounded-xl bg-white object-contain" />
          ) : (
            <span aria-hidden className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-white text-xl font-bold text-(--shop)">
              {store.name.slice(0, 1)}
            </span>
          )}
          <span className="min-w-0">
            <span className="block truncate text-xl font-semibold">{store.name}</span>
            {store.tagline && <span dir="auto" className="block truncate text-sm text-white/85 rtl:text-right">{store.tagline}</span>}
          </span>
        </Link>
        <Link href={`/shop/${store.slug}/orders`} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/40 px-3.5 font-medium hover:bg-white/10">
          <ReceiptIcon size={20} />
          <span className="max-w-32 truncate">{customerName ?? t("myOrders")}</span>
        </Link>
        <div className="text-ink">
          <LanguageSwitch />
        </div>
      </div>
    </header>
  );
}
