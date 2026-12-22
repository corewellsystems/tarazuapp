import { route } from "@/server/api";
import { journalInput, listJournal, writeJournal } from "@/server/services/accounts";

export const GET = route({}, ({ context }) => listJournal(context));
export const POST = route({ body: journalInput }, ({ context, body }) => writeJournal(context, body));
