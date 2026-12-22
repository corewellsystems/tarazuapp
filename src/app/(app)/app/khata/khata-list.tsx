"use client";

import { useTranslations } from "next-intl";
import Link from "next/link";
import { useState } from "react";
import { Balance } from "@/components/app/balance";
import { useShop } from "@/components/app/shop";
import { Badge, Empty, Figure, PageHeader, Panel } from "@/components/ui/layout";
import { Money } from "@/components/ui/money";
import { When } from "@/components/ui/when";
import type { PartyRow } from "@/server/services/parties";
import { PartyDialog } from "./party-dialog";

type Side = "customer" | "supplier";
type KhataListProps = { parties: PartyRow[]; priceLists: { id: string; name: string }[]; startSide: Side };

/** Everyone who owes the shop, and everyone the shop owes. */
export function KhataList({ parties, priceLists, startSide }: KhataListProps) {
  const t = useTranslations("Khata");
  const tCommon = useTranslations("Common");
  const { can, isReadOnly } = useShop();
  const [side, setSide] = useState<Side>(startSide);
  const [search, setSearch] = useState("");

  const onSide = parties.filter((party) => (side === "customer" ? party.isCustomer : party.isSupplier));
  const text = search.trim().toLowerCase();
  const found = onSide.filter((party) => !text || [party.name, party.phone, party.area].some((value) => value?.toLowerCase().includes(text)));
  const total = (sign: 1 | -1) => parties.reduce((sum, party) => sum + Math.max(party.balance * sign, 0), 0);

  return (
    <>
      <PageHeader title={t("title")}>
        {can("parties.edit") && !isReadOnly && <PartyDialog key={side} side={side} priceLists={priceLists} buttonProps={{ look: "main" }} />}
      </PageHeader>

      <div className="mb-5 grid max-w-2xl grid-cols-2 gap-3">
        <Figure label={t("toReceive")} tone="bad">
          <Money paisa={total(1)} />
        </Figure>
        <Figure label={t("toGive")} tone="good">
          <Money paisa={total(-1)} />
        </Figure>
      </div>

      <div className="mb-4 flex flex-wrap gap-2.5">
        <div role="group" aria-label={t("title")} className="flex rounded-xl border border-line bg-surface p-1">
          {(["customer", "supplier"] as const).map((one) => (
            <button
              key={one}
              type="button"
              aria-pressed={side === one}
              onClick={() => setSide(one)}
              className={`min-h-9 rounded-lg px-4 font-medium ${side === one ? "bg-ink text-white" : "text-soft hover:text-ink"}`}
            >
              {t(one === "customer" ? "customers" : "suppliers")}
            </button>
          ))}
        </div>
        <input
          type="search"
          aria-label={t("find")}
          placeholder={t("find")}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="min-h-11 min-w-60 flex-1 rounded-xl border border-line-strong bg-surface px-3.5 placeholder:text-soft hover:border-soft"
        />
      </div>

      <Panel>
        {onSide.length === 0 ? (
          <Empty text={t(side === "customer" ? "noCustomers" : "noSuppliers")} />
        ) : found.length === 0 ? (
          <Empty text={tCommon("nothingFound")} />
        ) : (
          <ul className="divide-y divide-line">
            {found.map((party) => (
              <li key={party.id}>
                <Link href={`/app/khata/${party.id}`} className="flex min-h-16 items-center justify-between gap-4 px-5 py-3 hover:bg-canvas/60">
                  <span className="min-w-0">
                    <span className="flex flex-wrap items-center gap-2 font-semibold">
                      {party.name}
                      {!party.active && <Badge>{tCommon("inactive")}</Badge>}
                      {party.overdueOn && <Badge tone="bad">{t.rich("overdue", { date: <When at={party.overdueOn} /> } as never)}</Badge>}
                    </span>
                    <span className="block text-sm text-soft">
                      {party.phone && <bdi dir="ltr">{party.phone}</bdi>}
                      {party.phone && party.area && " · "}
                      {party.area}
                    </span>
                  </span>
                  <Balance paisa={party.balance} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}
