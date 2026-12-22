import { LockSimpleIcon, PlusIcon } from "@phosphor-icons/react/ssr";
import { useTranslations } from "next-intl";
import Link from "next/link";
import type { Permission } from "@/shared/permissions";
import type { Plan } from "@/shared/plans";
import { menuFor, phoneLinks } from "./nav";
import { NavLink } from "./nav-link";
import { NewOrdersBadge } from "./new-orders";

type MenuProps = { permissions: Permission[]; plan: Plan };

/** The full menu: beside the page on a computer, and on the "More" page on a phone. */
export function Menu({ permissions, plan }: MenuProps) {
  const t = useTranslations("Nav");
  return (
    <nav aria-label={t("more")} className="space-y-4">
      {menuFor(permissions, plan).map((group, index) => (
        <div key={index}>
          {group.title && <p className="px-3 pb-1 text-sm text-soft">{t(group.title)}</p>}
          <ul className="space-y-0.5">
            {group.links.map((link) => (
              <li key={link.href}>
                <NavLink
                  href={link.href}
                  className="flex min-h-11 items-center gap-3 rounded-xl px-3 font-medium hover:bg-canvas"
                  activeClassName="bg-ink text-white hover:bg-ink"
                >
                  <link.icon size={20} className="shrink-0" />
                  <span className="flex-1">{t(link.text)}</span>
                  {link.href === "/app/store" && <NewOrdersBadge />}
                  {link.isLocked && <LockSimpleIcon size={16} weight="bold" aria-label={t("locked")} className="text-soft" />}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function SellButton() {
  const t = useTranslations("Nav");
  return (
    <Link
      href="/app/sell"
      className="flex min-h-13 items-center justify-center gap-2 rounded-xl bg-brass px-4 font-semibold hover:bg-brass-deep"
    >
      <PlusIcon size={20} weight="bold" />
      {t("sell")}
    </Link>
  );
}

/** The bar at the bottom of a phone, with "New sale" in the middle. */
export function PhoneBar({ permissions }: { permissions: Permission[] }) {
  const t = useTranslations("Nav");
  const links = phoneLinks.filter((link) => !link.permission || permissions.includes(link.permission));
  const middle = Math.ceil(links.length / 2);

  const item = (link: (typeof links)[number]) => (
    <li key={link.href} className="flex-1">
      <NavLink href={link.href} className="relative flex min-h-16 flex-col items-center justify-center gap-0.5 text-xs text-soft" activeClassName="font-semibold text-ink!">
        <link.icon size={24} />
        {link.href === "/app/more" && <NewOrdersBadge className="absolute start-1/2 top-1" />}
        <span className="max-w-20 truncate">{t(link.text)}</span>
      </NavLink>
    </li>
  );

  return (
    <nav aria-label={t("more")} className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden">
      <ul className="flex items-center">
        {links.slice(0, middle).map(item)}
        {permissions.includes("sales.create") && (
          <li className="px-2">
            <Link href="/app/sell" aria-label={t("sell")} className="grid h-13 w-13 place-items-center rounded-2xl bg-brass">
              <PlusIcon size={26} weight="bold" />
            </Link>
          </li>
        )}
        {links.slice(middle).map(item)}
      </ul>
    </nav>
  );
}
