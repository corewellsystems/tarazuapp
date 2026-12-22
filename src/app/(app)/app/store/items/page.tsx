import { pageContext } from "@/server/page";
import { listOnlineItems } from "@/server/services/store";
import { OnlineItems } from "./online-items";

export default async function StoreItemsPage() {
  const context = await pageContext("store.manage", "store");
  return <OnlineItems items={await listOnlineItems(context)} isReadOnly={context.isReadOnly} />;
}
