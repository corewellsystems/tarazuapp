import { route } from "@/server/api";

/** Who is signed in, their shop, plan and permissions. The mobile app starts here. */
export const GET = route({}, async ({ context }) => context);
