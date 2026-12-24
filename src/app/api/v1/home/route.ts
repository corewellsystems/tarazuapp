import { route } from "@/server/api";
import { can } from "@/server/auth/context";
import { getHome } from "@/server/services/reports";
import { countNewOrders } from "@/server/services/store";
import { today } from "@/shared/dates";
import { planHas } from "@/shared/plans";

/** The first screen of the mobile app. `newOrders` is null for people without the online store. */
export const GET = route({}, async ({ context }) => {
  const hasStore = can(context, "store.manage") && planHas(context.plan, "store");
  const [home, newOrders] = await Promise.all([getHome(context, today()), hasStore ? countNewOrders(context) : null]);
  return { ...home, newOrders };
});
