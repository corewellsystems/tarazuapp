import { adminRoute } from "@/server/platform/context";
import { setSuspended, suspendInput } from "@/server/platform/services";

export const POST = adminRoute(suspendInput, ({ params, body }) => setSuspended(params.id!, body.suspended));
