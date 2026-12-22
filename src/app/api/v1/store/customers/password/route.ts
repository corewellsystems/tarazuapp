import { route } from "@/server/api";
import { customerPhone, newCustomerPassword } from "@/server/services/store-customers";

export const POST = route({ body: customerPhone }, ({ context, body }) => newCustomerPassword(context, body));
