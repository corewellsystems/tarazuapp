import { route } from "@/server/api";
import { addPriceList, listPriceLists, priceListInput } from "@/server/services/items";

export const GET = route({}, ({ context }) => listPriceLists(context));
export const POST = route({ body: priceListInput }, ({ context, body }) => addPriceList(context, body));
