import { getTranslations } from "next-intl/server";
import { NavLink } from "@/components/app/nav-link";
import { can } from "@/server/auth/context";
import { pageContext } from "@/server/page";
import type { Permission } from "@/shared/permissions";

const pages: { slug: "shop" | "branches" | "people" | "plan" | "account" | "activity"; permission?: Permission }[] = [
  { slug: "shop", permission: "settings.manage" },
  { slug: "branches", permission: "settings.manage" },
  { slug: "people", permission: "staff.manage" },
  { slug: "plan", permission: "billing.manage" },
  { slug: "activity", permission: "activity.view" },
  { slug: "account" },
];

export default async function SettingsLayout({ children }: LayoutProps<"/app/settings">) {
  const context = await pageContext();
  const t = await getTranslations("Settings");
  return (
    <div className="grid gap-x-10 gap-y-5 lg:grid-cols-[14rem_1fr]">
      <div>
        <h1 className="text-2xl font-semibold">{t("title")}</h1>
        <nav aria-label={t("title")} className="mt-3 -mx-4 flex gap-1 slide-row px-4 lg:mx-0 lg:flex-col lg:px-0">
          {pages
            .filter((page) => !page.permission || can(context, page.permission))
            .map((page) => (
              <NavLink
                key={page.slug}
                href={`/app/settings/${page.slug}`}
                className="flex min-h-11 shrink-0 items-center rounded-xl px-3 font-medium whitespace-nowrap hover:bg-line/60"
                activeClassName="bg-ink text-white hover:bg-ink"
              >
                {t(page.slug)}
              </NavLink>
            ))}
        </nav>
      </div>
      <div className="min-w-0 space-y-5">{children}</div>
    </div>
  );
}
