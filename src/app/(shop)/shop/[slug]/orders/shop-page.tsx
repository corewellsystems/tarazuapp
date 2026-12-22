import { ArrowLeftIcon } from "@phosphor-icons/react/ssr";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { PoweredBy } from "@/components/powered-by";
import type { PublicStore } from "@/server/services/store";
import { ShopHeader } from "../shop-header";

/** A smaller page of the store, such as an order. */
export function ShopPage({ store, customerName, children }: { store: PublicStore; customerName: string | null; children: React.ReactNode }) {
  const t = useTranslations("Shopfront");
  return (
    <div style={{ "--shop": store.colour } as React.CSSProperties} className="flex min-h-dvh flex-col">
      <ShopHeader store={store} customerName={customerName} />
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-5">
        <Link href={`/shop/${store.slug}`} className="mb-3 inline-flex min-h-11 items-center gap-2 font-medium underline-offset-4 hover:underline">
          <ArrowLeftIcon size={18} className="rtl:-scale-x-100" />
          {t("backToShop")}
        </Link>
        {children}
      </main>
      <footer className="border-t border-line bg-surface px-4 py-4">
        <PoweredBy />
      </footer>
    </div>
  );
}
