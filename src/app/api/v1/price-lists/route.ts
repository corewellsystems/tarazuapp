import { route } from "@/server/api";
import { addPriceList, priceListInput } from "@/server/services/items";

export const POST = route({ body: priceListInput }, ({ context, body }) => addPriceList(context, body));
