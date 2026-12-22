import { getTranslations } from "next-intl/server";
import { Empty, Panel, Table } from "@/components/ui/layout";
import { When } from "@/components/ui/when";
import type { activity } from "@/messages/activity";
import { pageContext } from "@/server/page";
import { listActivity } from "@/server/services/audit";

export default async function ActivityPage() {
  const context = await pageContext("activity.view", "activity_log");
  const t = await getTranslations("Activity");
  const tCommon = await getTranslations("Common");
  const rows = await listActivity(context);

  const actionText = (action: string) => {
    const key = action.replace(".", "_") as keyof typeof activity;
    return t.has(key) ? t(key) : action;
  };

  return (
    <Panel title={t("title")}>
      {rows.length === 0 ? (
        <Empty text={t("empty")} />
      ) : (
        <Table
          rows={rows}
          rowKey={(row) => row.id}
          columns={[
            { title: tCommon("time"), cell: (row) => <When at={row.at} time /> },
            { title: tCommon("person"), cell: (row) => row.person },
            { title: t("what"), cell: (row) => <span className="font-medium">{actionText(row.action)}</span> },
            { title: t("details"), cell: (row) => <span className="text-soft">{describe(row.details)}</span>, wideOnly: true },
          ]}
        />
      )}
    </Panel>
  );
}

function describe(details: Record<string, unknown> | null): string {
  return Object.values(details ?? {})
    .filter((value) => typeof value === "string" || typeof value === "number")
    .join(", ");
}
