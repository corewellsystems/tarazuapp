import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { NavLink } from "@/components/app/nav-link";
import { SignOutButton } from "@/components/app/sign-out-button";
import { LanguageSwitch } from "@/components/language-switch";
import { Logo } from "@/components/logo";
import { ToastProvider } from "@/components/ui/toast";
import { adminPage } from "@/server/platform/context";

const pages = ["businesses", "payments", "settings"] as const;

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const admin = await adminPage();
  const t = await getTranslations("Platform");
  return (
    <ToastProvider>
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3 md:px-8">
          <Logo />
          <span className="rounded-lg bg-ink px-2.5 py-1 text-sm font-medium text-white">{t("title")}</span>
          <nav className="flex gap-1">
            {pages.map((page) => (
              <NavLink key={page} href={`/admin/${page}`} className="flex min-h-11 items-center rounded-xl px-4 font-medium hover:bg-canvas" activeClassName="bg-ink text-white hover:bg-ink">
                {t(page)}
              </NavLink>
            ))}
          </nav>
          <div className="ms-auto flex items-center gap-2">
            <LanguageSwitch />
            <SignOutButton />
          </div>
        </div>
      </header>
      {!admin.hasTwoFactor && (
        <p className="border-b border-cream-line bg-cream-fade px-4 py-2.5 md:px-8">
          {t("twoFactorNeeded")}{" "}
          <Link href="/two-step" className="font-semibold underline underline-offset-4">
            {t("turnOn")}
          </Link>
        </p>
      )}
      <main className="mx-auto max-w-7xl px-4 py-6 md:px-8">
        {children}
        <p className="mt-6 text-sm text-soft">{t("privacy")}</p>
      </main>
    </ToastProvider>
  );
}
