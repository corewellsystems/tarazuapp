import { route } from "@/server/api";
import { methodInput, saveMethod } from "@/server/services/payments";

export const PATCH = route({ body: methodInput }, ({ context, params, body }) => saveMethod(context, params.id!, body));
