import { answer, readBody, route } from "@/server/api";
import { getLogin } from "@/server/auth/context";
import { AppError } from "@/server/errors";
import { businessSettings, createBusiness, newBusiness, updateBusiness } from "@/server/services/business";

/** Opens a new shop. The person is signed in, but has no shop yet. */
export function POST(request: Request) {
  return answer(request, async () => {
    const login = await getLogin();
    if (!login) throw new AppError("sign_in", 401);
    await createBusiness(login.user.id, await readBody(request, newBusiness));
  });
}

export const PATCH = route({ body: businessSettings }, ({ context, body }) => updateBusiness(context, body));
