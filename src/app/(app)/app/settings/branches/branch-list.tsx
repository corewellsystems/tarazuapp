"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { remember } from "@/components/app/branch-switch";
import { useShop } from "@/components/app/shop";
import { Button, LinkButton } from "@/components/ui/button";
import { SelectField } from "@/components/ui/field";
import { Badge, Panel } from "@/components/ui/layout";
import { RecordDialog } from "@/components/ui/record-form";
import { useSave } from "@/lib/api";
import type { FieldSpec } from "@/logic/record-fields";
import type { Branch } from "@/server/auth/context";

export function BranchList({ branches, limit }: { branches: Branch[]; limit: number }) {
  const t = useTranslations("Settings");
  const tAccount = useTranslations("Account");
  const tCommon = useTranslations("Common");
  const router = useRouter();
  const shop = useShop();
  const { save, isSaving } = useSave();

  const fields: FieldSpec[] = [
    { name: "name", label: t("branchName"), required: true },
    { name: "phone", label: tAccount("shopPhone"), kind: "phone" },
    { name: "address", label: t("address") },
  ];
  const counters = branches.find((branch) => branch.id === shop.branch.id)?.counters ?? [];

  return (
    <>
      <Panel
        title={t("branches")}
        action={
          branches.length < limit ? (
            <RecordDialog title={t("addBranch")} button={t("addBranch")} buttonProps={{ size: "small" }} path="/api/v1/branches" fields={fields} />
          ) : (
            <LinkButton size="small" href="/app/settings/plan">
              {tCommon("upgrade")}
            </LinkButton>
          )
        }
      >
        <p className="px-5 pt-3 text-sm text-soft">{t("branchUse", { used: branches.length, limit })}</p>
        <ul className="divide-y divide-line">
          {branches.map((branch) => (
            <li key={branch.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 px-5 py-4">
              <div className="min-w-40 flex-1">
                <p className="font-semibold">{branch.name}</p>
                <p className="text-sm text-soft">{[branch.address, branch.phone].filter(Boolean).join(", ")}</p>
                <p className="mt-1.5 flex flex-wrap gap-1.5">
                  {branch.counters.map((counter) => (
                    <Badge key={counter.id}>{counter.code}</Badge>
                  ))}
                </p>
              </div>
              <Button size="small" disabled={isSaving} onClick={() => save("POST", `/api/v1/branches/${branch.id}/counters`)}>
                {t("addCounter")}
              </Button>
              <RecordDialog
                title={branch.name}
                button={tCommon("edit")}
                buttonProps={{ size: "small" }}
                method="PATCH"
                path={`/api/v1/branches/${branch.id}`}
                initial={branch}
                fields={fields}
              />
            </li>
          ))}
        </ul>
      </Panel>

      <Panel className="max-w-md p-5">
        <SelectField
          label={t("thisDevice")}
          hint={t("thisDeviceHint")}
          value={shop.counter.id}
          options={counters.map((counter) => ({ value: counter.id, label: counter.code }))}
          onChange={(event) => {
            remember("counter", event.target.value);
            router.refresh();
          }}
        />
      </Panel>
    </>
  );
}
