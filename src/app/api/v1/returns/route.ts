import { route } from "@/server/api";
import { returnInput, returnSale } from "@/server/services/returns";

export const POST = route({ body: returnInput }, ({ context, body }) => returnSale(context, body));
