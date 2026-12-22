import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { Quantity } from "@/components/app/quantity";
import { Badge, PageHeader, Panel, Table } from "@/components/ui/layout";
import { Money } from "@/components/ui/money";
import { When } from "@/components/ui/when";
import { pageContext } from "@/server/page";
import { listMethods } from "@/server/services/payments";
import { getPurchase } from "@/server/services/purchases";
import { PurchaseActions } from "./purchase-actions";

export default async function PurchasePage({ params }: PageProps<"/app/purchases/[id]">) {
  const context = await pageContext("purchases.manage");
  const { id } = await params;
  const [purchase, methods] = await Promise.all([getPurchase(context, id), listMethods(context)]);
  const t = await getTranslations("Purchase");
  const tCommon = await getTranslations("Common");

  const totals = [
    { name: t("subtotal"), paisa: purchase.subtotal },
    { name: t("discount"), paisa: -purchase.discount },
    { name: t("charges"), paisa: purchase.charges },
  ].filter((row, index) => index === 0 || row.paisa !== 0);

  return (
    <>
      <PageHeader title={`${t("number")} P-${purchase.serial}`} text={<When at={purchase.at} time />}>
        <PurchaseActions purchase={purchase} methods={methods} />
      </PageHeader>

      {purchase.cancelledAt && (
        <p className="mb-4 rounded-xl bg-owed-tint px-4 py-3 text-owed">
          <strong>{t("wasCancelled")}</strong>
          {purchase.cancelReason && `: ${purchase.cancelReason}`}
        </p>
      )}

      <div className="grid items-start gap-5 lg:grid-cols-[1fr_20rem]">
        <Panel>
          <Table
            rows={purchase.lines}
            rowKey={(line) => line.id}
            columns={[
              {
                title: t("item"),
                cell: (line) => (
                  <Link href={`/app/items/${line.itemId}`} className="font-medium underline-offset-4 hover:underline">
                    {line.name}
                  </Link>
                ),
              },
              {
                title: t("quantity"),
                number: true,
                cell: (line) => (
                  <>
                    <Quantity value={line.quantity} unit={line.unit} pack={line.pack} />
                    {line.returned > 0 && (
                      <span className="block text-sm text-owed">
                        −<Quantity value={line.returned} unit={line.unit} pack={line.pack} />
                      </span>
                    )}
                  </>
                ),
              },
              { title: t("unitCost"), number: true, cell: (line) => <Money paisa={line.unitCost} /> },
              { title: t("realCost"), number: true, cell: (line) => <Money paisa={line.total} className="font-medium" /> },
            ]}
          />
        </Panel>

        <div className="space-y-5">
          <Panel className="p-5">
            {purchase.party && (
              <p className="mb-3">
                <span className="text-soft">{t("supplier")}: </span>
                <Link href={`/app/khata/${purchase.party.id}`} className="font-semibold underline underline-offset-4">
                  {purchase.party.name}
                </Link>
              </p>
            )}
            {purchase.supplierBill && (
              <p className="mb-3">
                <span className="text-soft">{t("supplierBill")}: </span>
                <bdi dir="ltr">{purchase.supplierBill}</bdi>
              </p>
            )}
            <dl className="space-y-1">
              {totals.map((row) => (
                <div key={row.name} className="flex justify-between">
                  <dt className="text-soft">{row.name}</dt>
                  <dd>
                    <Money paisa={row.paisa} />
                  </dd>
                </div>
              ))}
              <div className="flex justify-between border-t border-line pt-2 text-lg font-semibold">
                <dt>{t("total")}</dt>
                <dd>
                  <Money paisa={purchase.grandTotal} />
                </dd>
              </div>
              {purchase.payments.map((payment, index) => (
                <div key={index} className="flex justify-between">
                  <dt className="text-soft">{payment.method}</dt>
                  <dd>
                    <Money paisa={payment.amount} />
                  </dd>
                </div>
              ))}
            </dl>
            {purchase.note && <p className="mt-3 text-soft">{purchase.note}</p>}
          </Panel>

          {purchase.returns.length > 0 && (
            <Panel title={t("returns")}>
              <ul className="divide-y divide-line">
                {purchase.returns.map((one) => (
                  <li key={one.id} className="flex justify-between gap-3 px-5 py-3">
                    <When at={one.at} />
                    {one.cancelledAt ? <Badge tone="bad">{tCommon("cancelled")}</Badge> : <Money paisa={one.total} className="font-semibold" />}
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </div>
      </div>
    </>
  );
}
