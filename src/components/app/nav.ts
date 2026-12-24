import {
  ArmchairIcon,
  ArrowsLeftRightIcon,
  BookOpenTextIcon,
  ChartBarIcon,
  ChatCircleTextIcon,
  GearSixIcon,
  HouseIcon,
  MoneyIcon,
  NotebookIcon,
  PackageIcon,
  ReceiptIcon,
  ScalesIcon,
  ShoppingCartSimpleIcon,
  StorefrontIcon,
  TruckIcon,
  UsersThreeIcon,
  VaultIcon,
} from "@phosphor-icons/react/ssr";
import type { Icon } from "@phosphor-icons/react";
import type { nav } from "@/messages/nav";
import type { Permission } from "@/shared/permissions";
import { planHas, type Feature, type Plan } from "@/shared/plans";

type NavText = keyof typeof nav;
export type NavLink = { href: string; text: NavText; icon: Icon; permission?: Permission; feature?: Feature; /** Only in this place of the menu when the plan has it, or when it does not. */ onlyWhen?: "open" | "locked" };
type NavGroup = { title?: NavText; links: NavLink[] };

const groups: NavGroup[] = [
  { links: [{ href: "/app", text: "home", icon: HouseIcon }] },
  {
    title: "groupDaily",
    links: [
      { href: "/app/sales", text: "sales", icon: ReceiptIcon, permission: "sales.view" },
      // A shop that sells online needs to see new orders without scrolling.
      { href: "/app/store", text: "store", icon: StorefrontIcon, permission: "store.manage", feature: "store", onlyWhen: "open" },
      { href: "/app/khata", text: "khata", icon: NotebookIcon, permission: "parties.view" },
      { href: "/app/register", text: "register", icon: VaultIcon, permission: "sales.create" },
    ],
  },
  {
    title: "groupStock",
    links: [
      { href: "/app/items", text: "items", icon: PackageIcon, permission: "items.view" },
      { href: "/app/purchases", text: "purchases", icon: ShoppingCartSimpleIcon, permission: "purchases.manage" },
      { href: "/app/transfers", text: "transfers", icon: ArrowsLeftRightIcon, permission: "stock.transfer", feature: "transfers" },
    ],
  },
  {
    title: "groupMoney",
    links: [
      { href: "/app/money", text: "money", icon: MoneyIcon, permission: "expenses.manage" },
      { href: "/app/reports", text: "reports", icon: ChartBarIcon, permission: "reports.view" },
      { href: "/app/accounts", text: "accounts", icon: ScalesIcon, permission: "accounts.manage", feature: "accounts" },
      { href: "/app/assets", text: "assets", icon: ArmchairIcon, permission: "assets.manage", feature: "assets" },
    ],
  },
  {
    title: "groupGrow",
    links: [
      { href: "/app/bookings", text: "bookings", icon: TruckIcon, permission: "distribution.manage", feature: "distribution" },
      { href: "/app/payroll", text: "payroll", icon: UsersThreeIcon, permission: "payroll.manage", feature: "payroll" },
      { href: "/app/store", text: "store", icon: StorefrontIcon, permission: "store.manage", feature: "store", onlyWhen: "locked" },
      { href: "/app/ask", text: "ask", icon: ChatCircleTextIcon },
    ],
  },
  { links: [{ href: "/app/settings", text: "settings", icon: GearSixIcon }] },
];

/** The four places a phone shows at the bottom, besides "New sale". */
export const phoneLinks: NavLink[] = [
  { href: "/app", text: "home", icon: HouseIcon },
  { href: "/app/khata", text: "khata", icon: NotebookIcon, permission: "parties.view" },
  { href: "/app/items", text: "itemsShort", icon: PackageIcon, permission: "items.view" },
  { href: "/app/more", text: "more", icon: BookOpenTextIcon },
];

/** The menu for one person: what they may open, with locks on what the plan does not include. */
export function menuFor(permissions: Permission[], plan: Plan) {
  return groups
    .map((group) => ({
      ...group,
      links: group.links
        .filter((link) => !link.permission || permissions.includes(link.permission))
        .map((link) => ({ ...link, isLocked: Boolean(link.feature && !planHas(plan, link.feature)) }))
        .filter((link) => !link.onlyWhen || (link.onlyWhen === "locked") === link.isLocked),
    }))
    .filter((group) => group.links.length > 0);
}
