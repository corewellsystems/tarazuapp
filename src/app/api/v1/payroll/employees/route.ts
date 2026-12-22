import { route } from "@/server/api";
import { employeeInput, saveEmployee } from "@/server/services/payroll";

export const POST = route({ body: employeeInput }, ({ context, body }) => saveEmployee(context, body));
