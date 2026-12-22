import { route } from "@/server/api";
import { getCatalog } from "@/server/services/items";
import { listParties } from "@/server/services/parties";
import { listMethods } from "@/server/services/payments";

/** Everything the sale screen keeps on the device, so it can sell without internet. */
export const GET = route({}, async ({ context }) => {
  const [items, methods, customers] = await Promise.all([
    getCatalog(context),
    listMethods(context),
    listParties(context, "customer"),
  ]);
  return { items, methods, customers };
});
