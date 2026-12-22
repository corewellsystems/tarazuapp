import { route } from "@/server/api";
import { closeInput, closeRegister } from "@/server/services/register";

export const POST = route({ body: closeInput }, ({ context, params, body }) => closeRegister(context, params.id!, body));
