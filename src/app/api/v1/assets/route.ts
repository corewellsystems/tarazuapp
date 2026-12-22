import { route } from "@/server/api";
import { addAsset, assetInput, listAssets } from "@/server/services/assets";

export const GET = route({}, ({ context }) => listAssets(context));
export const POST = route({ body: assetInput }, ({ context, body }) => addAsset(context, body));
