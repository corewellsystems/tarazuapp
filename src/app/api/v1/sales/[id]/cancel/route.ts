import { route } from "@/server/api";
import { cancelReason } from "@/server/services/inputs";
import { cancelSale } from "@/server/services/sales";

export const POST = route({ body: cancelReason }, ({ context, params, body }) => cancelSale(context, params.id!, body.reason));
