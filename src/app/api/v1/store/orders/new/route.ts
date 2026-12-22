import { route } from "@/server/api";
import { countNewOrders } from "@/server/services/store";

export const GET = route({}, async ({ context }) => ({ count: await countNewOrders(context) }));
