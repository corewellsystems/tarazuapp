import { answer, readBody } from "@/server/api";
import { orderInput, placeOrder } from "@/server/services/store";

/** Anyone can order, without a login. A bot check and a limit per visitor protect the shop. */
export function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  return answer(request, async () => {
    // The hosting service writes this, so a visitor cannot choose it.
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    return placeOrder((await params).slug, ip, await readBody(request, orderInput));
  });
}
