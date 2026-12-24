import "server-only";
import { sql } from "drizzle-orm";
import { cookies, headers } from "next/headers";
import { cache } from "react";
import { permissionsOf, type Permission, type Role } from "@/shared/permissions";
import { planDetails, planHas, type Feature, type Plan } from "@/shared/plans";
import { db } from "../db/client";
import { withBusiness, type BusinessDb } from "../db/with-business";
import { AppError } from "../errors";
import { isInApp } from "../in-app";
import { auth } from "./auth";

export type Branch = {
  id: string;
  name: string;
  address: string | null;
  phone: string | null;
  counters: { id: string; code: string }[];
};

export type Business = {
  id: string;
  code: string;
  name: string;
  nameUr: string | null;
  kind: string;
  phone: string;
  city: string;
  address: string | null;
  taxNumber: string | null;
  allowNegativeStock: boolean;
  roundTo: number;
  grouping: "thousand" | "lakh";
  receiptLanguage: "en" | "ur";
  receiptSize: "80" | "58" | "a4";
  receiptNote: string | null;
  suspended: boolean;
  /** The owner closed the shop. It can be opened again for 30 days. */
  closedAt: string | null;
  isDemo: boolean;
};

type SessionRow = {
  membership: { id: string; role: Role; permissions: Permission[] | null; branchIds: string[] | null; seat: number };
  business: Business;
  branches: Branch[];
  subscription: { plan: Plan; kind: "trial" | "paid" | "gift"; endsAt: string } | null;
  appEndsAt: string | null;
};

/** The signed-in person, their shop, and what they may do right now. */
export type Context = {
  user: { id: string; name: string; email: string };
  membershipId: string;
  role: Role;
  permissions: Permission[];
  business: Business;
  /** The branches this person may work in. */
  branches: Branch[];
  branch: Branch;
  counter: { id: string; code: string };
  plan: Plan;
  planKind: "trial" | "paid" | "gift";
  planEndsAt: string;
  /** The plan ended. Everything can be seen and exported, but nothing can be added. */
  isReadOnly: boolean;
  /** Does the shop have the mobile app now, and until when? A demo shop always has it. */
  hasApp: boolean;
  appEndsAt: string | null;
};

export const branchCookie = "branch";
export const counterCookie = "counter";

/** The login alone, before a shop exists. Works with a cookie or a mobile token. */
export const getLogin = cache(async () => auth.api.getSession({ headers: await headers() }));

/**
 * Null means not signed in, or signed in without a shop yet. Each page and
 * request works it out once.
 */
export const getContext = cache(async (): Promise<Context | null> => {
  const login = await getLogin();
  if (!login) return null;
  const [jar, sent] = [await cookies(), await headers()];
  // The mobile app, and bills that waited for the internet, say which branch they mean.
  return loadContext(login.user, {
    branchId: sent.get("x-branch") ?? jar.get(branchCookie)?.value,
    counterId: sent.get("x-counter") ?? jar.get(counterCookie)?.value,
  });
});

/** The shop, plan and permissions of one person, in the branch they asked for. Only `evenClosed` opens a closed shop. */
export async function loadContext(
  user: { id: string; name: string; email: string },
  asked: { branchId?: string; counterId?: string; evenClosed?: boolean } = {},
): Promise<Context | null> {
  const result = await db.execute(sql`select session_context(${user.id}) as row`);
  const row = result.rows[0]?.row as SessionRow | null;
  if (!row || !row.subscription) return null;

  const plan = row.subscription.plan;
  if (row.business.suspended) throw new AppError("suspended", 403);
  if (row.business.closedAt && !asked.evenClosed) throw new AppError("shop_closed", 403);
  if (row.membership.seat > planDetails[plan].users) throw new AppError("seat_locked", 403);

  const allowed = row.membership.branchIds;
  const branches = row.branches
    .slice(0, planDetails[plan].branches)
    .filter((branch) => !allowed || allowed.includes(branch.id));
  if (branches.length === 0) throw new AppError("no_branch", 403);

  const branch = branches.find((one) => one.id === asked.branchId) ?? branches[0]!;
  const counter = branch.counters.find((one) => one.id === asked.counterId) ?? branch.counters[0]!;

  return {
    user: { id: user.id, name: user.name, email: user.email },
    membershipId: row.membership.id,
    role: row.membership.role,
    permissions: permissionsOf(row.membership.role, row.membership.permissions),
    business: row.business,
    branches,
    branch,
    counter,
    plan,
    planKind: row.subscription.kind,
    planEndsAt: row.subscription.endsAt,
    isReadOnly: new Date(row.subscription.endsAt) <= new Date(),
    hasApp: row.business.isDemo || (row.appEndsAt !== null && new Date(row.appEndsAt) > new Date()),
    appEndsAt: row.appEndsAt,
  };
}

/** The mobile app is paid for on its own. Without it the shop still opens in any browser. */
export async function refuseLockedApp(context: Context): Promise<void> {
  if (!context.hasApp && (await isInApp())) throw new AppError("app_locked", 403);
}

export function can(context: Context, permission: Permission): boolean {
  return context.permissions.includes(permission);
}

/** Every service calls this first when it reads. Hiding a button is not security. */
export function allowRead(context: Context, permission: Permission, feature?: Feature): void {
  if (!can(context, permission)) throw new AppError("not_allowed", 403);
  if (feature && !planHas(context.plan, feature)) throw new AppError("plan_locked", 403);
}

/** Every service calls this first when it changes something. */
export function allowWrite(context: Context, permission: Permission, feature?: Feature): void {
  allowRead(context, permission, feature);
  if (context.isReadOnly) throw new AppError("plan_ended", 403);
}

/** Everyone who tries a demo shop shares its login, so nobody may change it for the others. */
export function notInDemo(context: Context): void {
  if (context.business.isDemo) throw new AppError("demo_fixed", 403);
}

/** For a shop's own setup: its settings, staff logins and online store page. */
export function allowSetup(context: Context, permission: Permission, feature?: Feature): void {
  allowWrite(context, permission, feature);
  notInDemo(context);
}

/** Opens the shop's data. */
export function inBusiness<T>(context: Context, work: (tx: BusinessDb) => Promise<T>): Promise<T> {
  return withBusiness(context.business.id, work);
}
