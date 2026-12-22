import { route } from "@/server/api";
import { cancelReason } from "@/server/services/inputs";
import { cancelPurchase } from "@/server/services/purchases";

export const POST = route({ body: cancelReason }, ({ context, params, body }) => cancelPurchase(context, params.id!, body.reason));
