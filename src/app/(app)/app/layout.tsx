import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { BranchSwitch } from "@/components/app/branch-switch";
import { Clock } from "@/components/app/clock";
import { Menu, PhoneBar, SellButton } from "@/components/app/menu";
import { NewOrdersProvider } from "@/components/app/new-orders";
import { OutboxStatus } from "@/components/app/outbox-status";
import { ShopProvider } from "@/components/app/shop";
import { shopFrom } from "@/components/app/shop-from";
import { SignOutButton } from "@/components/app/sign-out-button";
import { HelpLink } from "@/components/help-link";
import { LanguageSwitch } from "@/components/language-switch";
import { Logo, LogoMark } from "@/components/logo";
import { PoweredBy } from "@/components/powered-by";
import { ToastProvider } from "@/components/ui/toast";
import { can } from "@/server/auth/context";
import { isInApp } from "@/server/in-app";
import { pageContext } from "@/server/page";
import { countNewOrders } from "@/server/services/store";
import { daysUntil } from "@/shared/dates";
import { planHas } from "@/shared/plans";

const warnDays = 5;

/** The frame around every page of the app. */
export default async function AppLayout({ children }: LayoutProps<"/app">) {
  const context = await pageContext();
  const t = await getTranslations("Settings");
  const { business, permissions, plan } = context;
  const daysLeft = daysUntil(context.planEndsAt);
  const hasNotice = context.isReadOnly || daysLeft <= warnDays;
  const hasStore = can(context, "store.manage") && planHas(plan, "store");

  // The mobile app has its own menu, bars and notices around the page.
  if (await isInApp()) {
    return (
      <ShopProvider shop={shopFrom(context)}>
        <ToastProvider>
          <NewOrdersProvider loaded={null}>
            <main className="px-4 py-5 [--top:0px]">{children}</main>
          </NewOrdersProvider>
        </ToastProvider>
      </ShopProvider>
    );
  }

  const newOrders = hasStore ? { count: await countNewOrders(context) } : null;

  return (
    <ShopProvider shop={shopFrom(context)}>
      <ToastProvider>
        <NewOrdersProvider loaded={newOrders}>
          <div className="flex min-h-dvh">
            <aside className="no-print sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-e border-line bg-surface md:flex">
              <div className="px-5 pt-5 pb-4">
                <Link href="/app" className="inline-block rounded-lg">
                  <Logo className="h-9" />
                </Link>
              </div>
              {permissions.includes("sales.create") && (
                <div className="px-3 pb-4">
                  <SellButton />
                </div>
              )}
              <div className="flex-1 overflow-y-auto px-3 pb-4">
                <Menu permissions={permissions} plan={plan} />
              </div>
              <div className="border-t border-line px-3 py-2">
                <HelpLink className="px-3 hover:bg-canvas" />
                <SignOutButton />
                <div className="px-3">
                  <PoweredBy />
                </div>
              </div>
            </aside>

            <div className={`flex min-w-0 flex-1 flex-col [--top:5.5rem] lg:[--top:4rem] ${hasNotice ? "[--notice:2.75rem]" : ""}`}>
              <header className="no-print sticky top-0 z-20 flex h-(--top) flex-col border-b border-line bg-surface/95 px-4 backdrop-blur md:px-8 lg:flex-row lg:items-center">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <LogoMark className="h-6 shrink-0 md:hidden" />
                  <p dir="auto" className="min-w-0 flex-1 truncate font-semibold rtl:text-right">
                    {business.name}
                  </p>
                  <OutboxStatus />
                  <BranchSwitch />
                  <LanguageSwitch />
                </div>
                <Clock />
              </header>

              {context.isReadOnly ? (
                <Notice strong text={`${t("planEnded")}. ${t("planEndedText")}`} link={t("choosePlan")} />
              ) : (
                daysLeft <= warnDays && <Notice text={`${t("yourPlan")}: ${t("daysLeft", { days: daysLeft })}`} link={t("choosePlan")} />
              )}

              <main className="mx-auto w-full max-w-7xl has-[[data-full-width]]:max-w-none flex-1 px-4 pt-6 pb-28 md:px-8 md:pb-10">{children}</main>
            </div>
          </div>
          <PhoneBar permissions={permissions} />
        </NewOrdersProvider>
      </ToastProvider>
    </ShopProvider>
  );
}

function Notice({ text, link, strong }: { text: string; link: string; strong?: boolean }) {
  return (
    <p className={`no-print flex h-(--notice) items-center gap-3 px-4 md:px-8 ${strong ? "bg-owed text-white" : "border-b border-cream-line bg-cream-fade"}`}>
      <span className="min-w-0 truncate">{text}</span>
      <Link href="/app/settings/plan" className="shrink-0 font-semibold underline underline-offset-4">
        {link}
      </Link>
    </p>
  );
}
