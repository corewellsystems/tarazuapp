import { route } from "@/server/api";
import { cancelReason } from "@/server/services/inputs";
import { cancelAdjustment } from "@/server/services/stock";

export const POST = route({ body: cancelReason }, ({ context, params, body }) => cancelAdjustment(context, params.id!, body.reason));
