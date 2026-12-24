import { answer } from "@/server/api";
import { AppError } from "@/server/errors";
import { getClosedShop, reopenShop } from "@/server/services/close-shop";

/** Opens a closed shop again, exactly as it was. */
export function POST(request: Request) {
  return answer(request, async () => {
    const context = await getClosedShop();
    if (!context) throw new AppError("not_found", 404);
    await reopenShop(context);
  });
}
