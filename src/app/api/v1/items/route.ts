import { route } from "@/server/api";
import { itemFilter, itemInput, listItems, saveItem } from "@/server/services/items";

export const GET = route({ query: itemFilter }, ({ context, query }) => listItems(context, query));
export const POST = route({ body: itemInput }, ({ context, body }) => saveItem(context, body));
