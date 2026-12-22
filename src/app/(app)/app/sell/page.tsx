import { pageContext } from "@/server/page";
import { can } from "@/server/auth/context";
import { getCatalog } from "@/server/services/items";
import { listParties } from "@/server/services/parties";
import { listMethods } from "@/server/services/payments";
import { getSale } from "@/server/services/sales";
import { amountText } from "@/shared/money";
import { changeShelf } from "@/shared/shelf";
import { SellScreen, type Correcting } from "./sell-screen";

export default async function SellPage({ searchParams }: PageProps<"/app/sell">) {
  const context = await pageContext("sales.create");
  const { correct } = await searchParams;
  const [items, methods, customers, old] = await Promise.all([
    getCatalog(context),
    listMethods(context),
    listParties(context, "customer"),
    typeof correct === "string" && can(context, "sales.cancel") ? getSale(context, correct) : null,
  ]);

  let correcting: Correcting | undefined;
  let shelf = items;
  if (old && !old.cancelledAt) {
    if (old.branchId === context.branch.id) shelf = changeShelf(items, old.lines, "put back");
    const party = customers.find((customer) => customer.id === old.party?.id) ?? null;
    const billDiscount = old.lines.reduce((sum, line) => sum + line.billDiscountShare, 0);
    correcting = {
      id: old.id,
      number: old.number,
      content: {
        party,
        lines: old.lines.map((line) => ({
          itemId: line.itemId,
          packId: line.packId,
          quantity: line.quantity,
          unitPrice: line.unitPrice,
          discount: line.discount ? { kind: "amount", amount: line.discount } : null,
        })),
        extras: {
          discount: billDiscount ? amountText(billDiscount) : "",
          charges: old.charges ? amountText(old.charges) : "",
          note: old.note ?? "",
        },
      },
    };
  }
  return <SellScreen key={correcting?.id ?? "new"} data={{ items: shelf, methods, customers }} correcting={correcting} />;
}
