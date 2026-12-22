import { route } from "@/server/api";
import { addCustomAccount, customAccountInput } from "@/server/services/accounts";

export const POST = route({ body: customAccountInput }, ({ context, body }) => addCustomAccount(context, body));
