import { route } from "@/server/api";
import { addStaff, newStaff } from "@/server/services/staff";

export const POST = route({ body: newStaff }, ({ context, body }) => addStaff(context, body));
