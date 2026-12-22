import { route } from "@/server/api";
import { addKhataPayment, khataPayment } from "@/server/services/payments";

export const POST = route({ body: khataPayment }, ({ context, body }) => addKhataPayment(context, body));
