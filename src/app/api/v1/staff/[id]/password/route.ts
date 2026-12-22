import { route } from "@/server/api";
import { setStaffPassword, staffPassword } from "@/server/services/staff";

export const POST = route({ body: staffPassword }, ({ context, params, body }) =>
  setStaffPassword(context, params.id!, body.password),
);
