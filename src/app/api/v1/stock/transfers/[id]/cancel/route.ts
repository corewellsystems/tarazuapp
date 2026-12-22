import { route } from "@/server/api";
import { cancelReason } from "@/server/services/inputs";
import { cancelTransfer } from "@/server/services/stock";

export const POST = route({ body: cancelReason }, ({ context, params, body }) => cancelTransfer(context, params.id!, body.reason));
