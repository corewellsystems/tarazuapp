import { route } from "@/server/api";
import { planPayment, sendPlanPayment } from "@/server/services/plan";

export const POST = route({ body: planPayment }, ({ context, body }) => sendPlanPayment(context, body));
