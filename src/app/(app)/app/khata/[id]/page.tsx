import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { Balance } from "@/components/app/balance";
import { Empty, PageHeader, Panel, Table } from "@/components/ui/layout";
import { Money } from "@/components/ui/money";
import { When } from "@/components/ui/when";
import { can } from "@/server/auth/context";
import { pageContext } from "@/server/page";
import { listPriceLists } from "@/server/services/items";
import { getParty, type LedgerRow } from "@/server/services/parties";
import { listMethods } from "@/server/services/payments";
import { PartyActions } from "./party-actions";

function pageOf(row: LedgerRow): string | null {
  if (row.kind === "sale") return `/app/sales/${row.documentId}`;
  if (row.kind === "purchase") return `/app/purchases/${row.documentId}`;
  return null;
}

export default async function PartyPage({ params }: PageProps<"/app/khata/[id]">) {
  const context = await pageContext("parties.view");
  const { id } = await params;
  const [party, methods, priceLists] = await Promise.all([
    getParty(context, id),
    listMethods(context),
    can(context, "items.view") ? listPriceLists(context) : [],
  ]);
  const t = await getTranslations("Khata");
  const tCommon = await getTranslations("Common");

  return (
    <>
      <p className="hidden text-lg font-semibold print:block">{context.business.name}</p>
      <PageHeader title={party.name} text={[party.phone, party.area, party.address].filter(Boolean).join(" · ")}>
        <PartyActions party={party} methods={methods} priceLists={priceLists} />
      </PageHeader>

      <Panel className="mb-5 flex max-w-md items-center justify-between p-5">
        <span className="text-lg">{t("balance")}</span>
        <Balance paisa={party.balance} large />
      </Panel>

      <Panel>
        {party.ledger.length === 0 ? (
          <Empty text={t("empty")} />
        ) : (
          <Table
            // The newest entry first, so nobody has to scroll to today.
            rows={party.ledger.toReversed()}
            rowKey={(row) => row.documentId}
            columns={[
              { title: tCommon("date"), cell: (row) => <When at={row.at} /> },
              {
                title: t("entry"),
                cell: (row) => {
                  const page = pageOf(row);
                  const text = (
                    <>
                      {t(`kind_${row.kind}`)} {row.number && <bdi dir="ltr">{row.number}</bdi>}
                    </>
                  );
                  return (
                    <>
                      {page ? (
                        <Link href={page} className="font-medium underline underline-offset-4">
                          {text}
                        </Link>
                      ) : (
                        <span className="font-medium">{text}</span>
                      )}
                      {row.note && <span className="block text-sm text-soft">{row.note}</span>}
                    </>
                  );
                },
              },
              { title: t("debit"), number: true, cell: (row) => (row.debit ? <Money paisa={row.debit} /> : "") },
              { title: t("credit"), number: true, cell: (row) => (row.credit ? <Money paisa={row.credit} /> : "") },
              { title: t("balance"), number: true, cell: (row) => <Money paisa={row.balance} className="font-semibold" /> },
            ]}
          />
        )}
      </Panel>
    </>
  );
}
