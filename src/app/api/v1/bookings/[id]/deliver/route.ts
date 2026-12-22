import { route } from "@/server/api";
import { deliverBooking, deliveryInput } from "@/server/services/distribution";

export const POST = route({ body: deliveryInput }, ({ context, params, body }) => deliverBooking(context, params.id!, body));
