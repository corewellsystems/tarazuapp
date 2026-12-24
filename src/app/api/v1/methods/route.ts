import { route } from "@/server/api";
import { listMethods, methodInput, saveMethod } from "@/server/services/payments";

export const GET = route({}, ({ context }) => listMethods(context));
export const POST = route({ body: methodInput }, ({ context, body }) => saveMethod(context, null, body));
