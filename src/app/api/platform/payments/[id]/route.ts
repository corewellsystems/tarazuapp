import { adminRoute } from "@/server/platform/context";
import { decidePayment, decision } from "@/server/platform/services";

export const POST = adminRoute(decision, ({ admin, params, body }) => decidePayment(admin.id, params.id!, body));
