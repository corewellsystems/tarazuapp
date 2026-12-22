import { route } from "@/server/api";
import { getRegister, openInput, openRegister } from "@/server/services/register";

export const GET = route({}, ({ context }) => getRegister(context));
export const POST = route({ body: openInput }, ({ context, body }) => openRegister(context, body));
