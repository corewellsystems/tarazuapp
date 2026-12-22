import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { Receipt } from "@/components/receipt/receipt";
import { receiptFromSale } from "@/components/receipt/receipt-data";
import { PageHeader, Panel } from "@/components/ui/layout";
import { When } from "@/components/ui/when";
import { pageContext } from "@/server/page";
import { listMethods } from "@/server/services/payments";
import { getSale } from "@/server/services/sales";
import { SaleActions } from "./sale-actions";
import { SaleReturns } from "./sale-returns";

export default async function SalePage({ params }: PageProps<"/app/sales/[id]">) {
  const context = await pageContext("sales.view");
  const { id } = await params;
  const [sale, methods] = await Promise.all([getSale(context, id), listMethods(context)]);
  const t = await getTranslations("Sale");

  return (
    <>
      <PageHeader title={`${t("number")} ${sale.number}`} text={
          <>
            <When at={sale.soldAt} time />
            {sale.offlineCode && <bdi> · {t("receiptCode", { code: sale.offlineCode })}</bdi>}
          </>
        }>
        <SaleActions sale={sale} methods={methods} />
      </PageHeader>

      {sale.cancelledAt && (
        <p className="mb-4 max-w-2xl rounded-xl bg-owed-tint px-4 py-3 text-owed">
          <strong>{t("wasCancelled")}</strong>
          {sale.cancelReason && `: ${sale.cancelReason}`}{" "}
          {sale.replacedById && (
            <Link href={`/app/sales/${sale.replacedById}`} className="font-semibold underline underline-offset-4">
              {t("seeCorrected")}
            </Link>
          )}
        </p>
      )}

      <div className="flex flex-wrap items-start gap-5">
        <Panel className="overflow-x-auto p-5">
          <Receipt data={receiptFromSale(sale)} business={context.business} />
        </Panel>
        {sale.returns.length > 0 && <SaleReturns returns={sale.returns} />}
      </div>
    </>
  );
}
