import { route } from "@/server/api";
import { listSales, makeSale, saleFilter, saleInput } from "@/server/services/sales";

export const GET = route({ query: saleFilter }, ({ context, query }) => listSales(context, query));
/** Bills that waited on a phone are taken even when the shop has just lost the app, so none is ever stuck there. */
export const POST = route({ body: saleInput, evenLockedApp: true }, ({ context, body }) => makeSale(context, body));
