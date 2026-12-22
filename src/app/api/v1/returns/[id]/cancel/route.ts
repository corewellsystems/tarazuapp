import { route } from "@/server/api";
import { cancelReason } from "@/server/services/inputs";
import { cancelReturn } from "@/server/services/returns";

export const POST = route({ body: cancelReason }, ({ context, params, body }) => cancelReturn(context, params.id!, body.reason));
