import { route } from "@/server/api";
import { cancelAsset } from "@/server/services/assets";
import { cancelReason } from "@/server/services/inputs";

export const POST = route({ body: cancelReason }, ({ context, params, body }) => cancelAsset(context, params.id!, body.reason));
