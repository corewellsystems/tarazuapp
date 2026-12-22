import { route } from "@/server/api";
import { getItem } from "@/server/services/items";

export const GET = route({}, ({ context, params }) => getItem(context, params.id!));
