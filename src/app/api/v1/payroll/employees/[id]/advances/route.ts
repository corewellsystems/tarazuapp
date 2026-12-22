import { route } from "@/server/api";
import { advanceInput, giveAdvance } from "@/server/services/payroll";

export const POST = route({ body: advanceInput }, ({ context, params, body }) => giveAdvance(context, params.id!, body));
