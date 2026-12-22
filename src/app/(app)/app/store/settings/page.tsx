import { redirect } from "next/navigation";
import { Panel } from "@/components/ui/layout";
import { pageContext } from "@/server/page";
import { getStore, storeColours } from "@/server/services/store";
import { CustomerPassword } from "./customer-password";
import { StoreForm } from "./store-form";

export default async function StoreSettingsPage() {
  const context = await pageContext("store.manage", "store");
  if (context.isReadOnly) redirect("/app/store");
  const store = await getStore(context);
  const initial = store ?? {
    slug: context.business.code,
    name: context.business.name,
    whatsapp: context.business.phone,
    colour: storeColours[0],
    isOpen: true,
  };
  return (
    <>
      <Panel className="max-w-2xl p-5">
        <StoreForm initial={initial} colours={[...storeColours]} />
      </Panel>
      {store && <CustomerPassword />}
    </>
  );
}
