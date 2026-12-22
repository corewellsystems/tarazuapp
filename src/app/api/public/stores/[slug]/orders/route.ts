import { answer, readBody } from "@/server/api";
import { orderInput, placeOrder } from "@/server/services/store";
import { signedInCustomer } from "@/server/services/store-customers";
import { visitorIp } from "@/server/visitor";

/** Anyone can order, without a login. A bot check and a limit per visitor protect the shop. */
export function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  return answer(request, async () => {
    const { slug } = await params;
    const customer = await signedInCustomer(slug);
    return placeOrder(slug, visitorIp(request), await readBody(request, orderInput), customer?.id);
  });
}
