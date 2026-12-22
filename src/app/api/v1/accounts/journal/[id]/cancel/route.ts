import { route } from "@/server/api";
import { cancelJournal } from "@/server/services/accounts";
import { cancelReason } from "@/server/services/inputs";

export const POST = route({ body: cancelReason }, ({ context, params, body }) => cancelJournal(context, params.id!, body.reason));
