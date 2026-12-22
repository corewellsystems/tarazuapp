import { route } from "@/server/api";
import { listSales, makeSale, saleFilter, saleInput } from "@/server/services/sales";

export const GET = route({ query: saleFilter }, ({ context, query }) => listSales(context, query));
export const POST = route({ body: saleInput }, ({ context, body }) => makeSale(context, body));
