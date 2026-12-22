import { route } from "@/server/api";
import { importInput, importItems } from "@/server/services/import-items";

export const POST = route({ body: importInput }, ({ context, body }) => importItems(context, body));
