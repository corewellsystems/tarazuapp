import { route } from "@/server/api";
import { methodInput, saveMethod } from "@/server/services/payments";

export const POST = route({ body: methodInput }, ({ context, body }) => saveMethod(context, null, body));
