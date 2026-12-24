import "server-only";
import { redirect } from "next/navigation";
import type { Permission } from "@/shared/permissions";
import { planHas, type Feature } from "@/shared/plans";
import { can, getContext, getLogin, refuseLockedApp, type Context } from "./auth/context";
import { AppError } from "./errors";

/**
 * Every page inside the app starts with this. It sends people to the right
 * place when they are signed out, have no shop, or may not open the page.
 */
export async function pageContext(permission?: Permission, feature?: Feature): Promise<Context> {
  const context = await openShop().catch((error) => {
    if (error instanceof AppError) return error.code;
    throw error;
  });

  if (typeof context === "string") redirect(`/blocked/${context}`);
  if (!context) redirect((await getLogin()) ? "/welcome" : "/login");
  if (permission && !can(context, permission)) redirect("/app");
  if (feature && !planHas(context.plan, feature)) redirect(`/app/locked/${feature}`);
  return context;
}

async function openShop(): Promise<Context | null> {
  const context = await getContext();
  if (context) await refuseLockedApp(context);
  return context;
}
