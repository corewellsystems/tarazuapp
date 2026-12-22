import { route } from "@/server/api";
import { disposeAsset, disposeInput } from "@/server/services/assets";

export const POST = route({ body: disposeInput }, ({ context, params, body }) => disposeAsset(context, params.id!, body));
