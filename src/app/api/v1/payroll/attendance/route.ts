import { route } from "@/server/api";
import { attendanceInput, saveAttendance } from "@/server/services/payroll";

export const POST = route({ body: attendanceInput }, ({ context, body }) => saveAttendance(context, body));
