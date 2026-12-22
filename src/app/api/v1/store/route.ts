import { route } from "@/server/api";
import { getStore, saveStore, storeInput } from "@/server/services/store";

export const GET = route({}, ({ context }) => getStore(context));
export const POST = route({ body: storeInput }, ({ context, body }) => saveStore(context, body));
