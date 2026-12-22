import { route } from "@/server/api";
import { cancelReason } from "@/server/services/inputs";
import { cancelPayment } from "@/server/services/payments";

export const POST = route({ body: cancelReason }, ({ context, params, body }) => cancelPayment(context, params.id!, body.reason));
