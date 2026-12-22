import { route } from "@/server/api";
import { cancelReason } from "@/server/services/inputs";
import { cancelPayslip } from "@/server/services/payroll";

export const POST = route({ body: cancelReason }, ({ context, params, body }) => cancelPayslip(context, params.id!, body.reason));
