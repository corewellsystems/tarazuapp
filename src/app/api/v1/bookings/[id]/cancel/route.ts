import { route } from "@/server/api";
import { cancelBooking } from "@/server/services/distribution";
import { cancelReason } from "@/server/services/inputs";

export const POST = route({ body: cancelReason }, ({ context, params, body }) => cancelBooking(context, params.id!, body.reason));
