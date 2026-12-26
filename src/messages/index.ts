import type { Locale } from "@/i18n/locales";
import { account } from "./account";
import { accounts } from "./accounts";
import { activity } from "./activity";
import { android } from "./android";
import { bill, design } from "./design";
import { common } from "./common";
import { errors } from "./errors";
import { home } from "./home";
import { items } from "./items";
import { khata, money, purchase, register } from "./khata";
import { nav } from "./nav";
import { offline } from "./offline";
import { permissions } from "./permissions";
import { phone } from "./phone";
import { platform } from "./platform";
import { ask, dashboard, reports, transfer } from "./reports";
import { receipt, sale } from "./sale";
import { settings } from "./settings";
import { assets, delivery, payroll } from "./staff";
import { shopfront, store } from "./store";
import { tools } from "./tools";
import { trust } from "./trust";

/** Every text has both languages side by side, so neither can be forgotten. */
export type Texts = Record<string, readonly [en: string, ur: string]>;

const areas = {
  Account: account,
  Accounts: accounts,
  Activity: activity,
  Android: android,
  Ask: ask,
  Assets: assets,
  Bill: bill,
  Common: common,
  Dashboard: dashboard,
  Delivery: delivery,
  Design: design,
  Errors: errors,
  Home: home,
  Items: items,
  Khata: khata,
  Money: money,
  Nav: nav,
  Offline: offline,
  Payroll: payroll,
  Permissions: permissions,
  Phone: phone,
  Platform: platform,
  Purchase: purchase,
  Receipt: receipt,
  Register: register,
  Reports: reports,
  Sale: sale,
  Settings: settings,
  Shopfront: shopfront,
  Store: store,
  Tools: tools,
  Transfer: transfer,
  Trust: trust,
} satisfies Record<string, Texts>;

export type Area = keyof typeof areas;
export type Messages = { [A in Area]: { [Key in keyof (typeof areas)[A]]: string } };

/** The texts of one language. Public pages ask for only the areas they show. */
export function messagesFor(locale: Locale, wanted: readonly Area[] = Object.keys(areas) as Area[]): Messages {
  const side = locale === "ur" ? 1 : 0;
  const pick = (texts: Texts) => Object.fromEntries(Object.entries(texts).map(([key, pair]) => [key, pair[side]]));
  return Object.fromEntries(wanted.map((area) => [area, pick(areas[area])])) as Messages;
}
