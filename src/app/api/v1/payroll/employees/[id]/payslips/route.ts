import { route } from "@/server/api";
import { makePayslip, payslipInput } from "@/server/services/payroll";

export const POST = route({ body: payslipInput }, ({ context, params, body }) => makePayslip(context, params.id!, body));
