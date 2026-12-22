import { route } from "@/server/api";
import { listOrders } from "@/server/services/store";

export const GET = route({}, ({ context }) => listOrders(context));
