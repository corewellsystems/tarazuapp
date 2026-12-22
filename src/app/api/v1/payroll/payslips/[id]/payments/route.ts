import { route } from "@/server/api";
import { paySalary, salaryPayment } from "@/server/services/payroll";

export const POST = route({ body: salaryPayment }, ({ context, params, body }) => paySalary(context, params.id!, body));
