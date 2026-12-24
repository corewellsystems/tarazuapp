"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Field } from "@/components/ui/field";
import { Empty, Panel } from "@/components/ui/layout";
import { Money } from "@/components/ui/money";
import { pictureUrl } from "@/lib/picture-url";
import { RecordDialog } from "@/components/ui/record-form";
import { useToast } from "@/components/ui/toast";
import { callApi } from "@/lib/api";
import { useErrorText } from "@/logic/use-error-text";
import type { OnlineItemRow } from "@/server/services/store";

const most = 100;

/** Switch each item on or off for the online store. It is saved at once. */
export function OnlineItems({ items, isReadOnly }: { items: OnlineItemRow[]; isReadOnly: boolean }) {
  const t = useTranslations("Store");
  const tCommon = useTranslations("Common");
  const errorText = useErrorText();
  const toast = useToast();
  const [search, setSearch] = useState("");
  const [switched, setSwitched] = useState<Record<string, boolean>>({});

  const isOnline = (item: OnlineItemRow) => switched[item.id] ?? item.showOnline;
  const text = search.trim().toLowerCase();
  const found = items.filter((item) => item.name.toLowerCase().includes(text));

  async function change(item: OnlineItemRow, showOnline: boolean) {
    setSwitched((old) => ({ ...old, [item.id]: showOnline }));
    const { error } = await callApi("PATCH", `/api/v1/store/items/${item.id}`, { showOnline, onlineText: item.onlineText });
    if (!error) return;
    setSwitched((old) => ({ ...old, [item.id]: !showOnline }));
    toast(errorText(error));
  }

  return (
    <div className="max-w-3xl">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
        <Field className="min-w-60 flex-1" label={t("findItem")} type="search" value={search} onChange={(event) => setSearch(event.target.value)} />
        <p className="pb-3 font-medium">{t("onlineCount", { count: items.filter(isOnline).length })}</p>
      </div>
      <Panel>
        {found.length === 0 ? (
          <Empty text={tCommon("nothingFound")} />
        ) : (
          <ul className="divide-y divide-line">
            {found.slice(0, most).map((item) => (
              <li key={item.id} className="flex items-center gap-4 px-5 py-3">
                {item.imageKey ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={pictureUrl(item.imageKey)} alt="" loading="lazy" className="h-12 w-12 rounded-lg object-cover" />
                ) : (
                  <span className="h-12 w-12 rounded-lg bg-canvas" title={t("noPicture")} />
                )}
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{item.name}</span>
                  <Money paisa={item.salePrice} className="text-sm text-soft" />
                </span>
                {isOnline(item) && !isReadOnly && (
                  <RecordDialog
                    title={item.name}
                    button={t("itemTextButton")}
                    buttonProps={{ size: "small", look: "quiet" }}
                    method="PATCH"
                    path={`/api/v1/store/items/${item.id}`}
                    initial={item}
                    toBody={(values) => ({ ...values, showOnline: true })}
                    fields={[{ name: "onlineText", label: t("itemText"), kind: "textarea" }]}
                  />
                )}
                <label className="grid h-11 w-11 cursor-pointer place-items-center">
                  <input
                    type="checkbox"
                    aria-label={t("showOnline", { item: item.name })}
                    className="h-6 w-6 accent-ink"
                    disabled={isReadOnly}
                    checked={isOnline(item)}
                    onChange={(event) => change(item, event.target.checked)}
                  />
                </label>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
