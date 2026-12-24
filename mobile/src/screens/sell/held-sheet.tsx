import { useEffect, useState } from "react";
import { View } from "react-native";
import { useTranslations } from "use-intl";
import type { ApiError } from "@/lib/api";
import type { BillContent } from "@/logic/use-bill";
import { callApi } from "~/lib/server";
import { IconButton } from "~/ui/button";
import { TrashIcon } from "~/ui/icons";
import { Empty, ErrorNote, Row } from "~/ui/layout";
import { Sheet } from "~/ui/sheet";
import { when } from "~/ui/when";

type HeldBill = { id: string; label: string; at: string; content: BillContent };
type HeldSheetProps = { open: boolean; onClose: () => void; onOpen: (content: BillContent) => void };

/** Bills put aside on any counter of this branch. Opening one takes it off the list. */
export function HeldSheet({ open, onClose, onOpen }: HeldSheetProps) {
  const t = useTranslations("Sale");
  return (
    <Sheet open={open} onClose={onClose} title={t("held")}>
      {open && (
        <HeldList
          onOpen={(content) => {
            onOpen(content);
            onClose();
          }}
        />
      )}
    </Sheet>
  );
}

function HeldList({ onOpen }: { onOpen: (content: BillContent) => void }) {
  const t = useTranslations("Sale");
  const tCommon = useTranslations("Common");
  const [bills, setBills] = useState<HeldBill[] | null>(null);
  const [error, setError] = useState<ApiError | null>(null);

  useEffect(() => {
    void callApi<HeldBill[]>("GET", "/api/v1/sales/held").then((result) => (result.error ? setError(result.error) : setBills(result.data)));
  }, []);

  /** True when the bill is really off the list, so two counters never open the same one. */
  async function drop(id: string): Promise<boolean> {
    const result = await callApi("DELETE", `/api/v1/sales/held/${id}`);
    if (result.error) setError(result.error);
    else setBills((old) => old?.filter((bill) => bill.id !== id) ?? null);
    return !result.error;
  }

  if (!bills) return error ? <ErrorNote error={error} /> : <Empty text="…" />;
  if (bills.length === 0) return <Empty text={t("noHeld")} />;
  return (
    <View>
      <ErrorNote error={error} />
      {bills.map((bill, index) => (
        <Row
          key={bill.id}
          isFirst={index === 0}
          title={bill.label}
          text={when(bill.at, true)}
          onPress={async () => (await drop(bill.id)) && onOpen(bill.content)}
          end={<IconButton label={tCommon("remove")} icon={TrashIcon} size={21} tone="soft" onPress={() => drop(bill.id)} />}
        />
      ))}
    </View>
  );
}
