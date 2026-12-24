import { useState } from "react";
import { FlatList, View } from "react-native";
import { useTranslations } from "use-intl";
import { uuidv7 } from "uuidv7";
import { newPartyFrom, searchParties } from "@/logic/find-parties";
import type { PickedParty } from "@/logic/use-bill";
import type { PartyRow } from "@/server/services/parties";
import { useSave } from "~/lib/use-save";
import { Balance } from "./amounts";
import { Button } from "./button";
import { Field } from "./field";
import { UserPlusIcon } from "./icons";
import { ErrorNote, Row } from "./layout";
import { Sheet } from "./sheet";
import { T, ltr } from "./text";

type PartySheetProps = { open: boolean; onClose: () => void; title: string; parties: PartyRow[]; onPick: (party: PickedParty) => void };

/** Finds a customer by name or mobile, or adds a new one without leaving the bill. */
export function PartySheet({ open, onClose, title, parties, onPick }: PartySheetProps) {
  const t = useTranslations("Sale");
  const tCommon = useTranslations("Common");
  const [search, setSearch] = useState("");
  const [isAdding, setAdding] = useState(false);

  function close() {
    setSearch("");
    setAdding(false);
    onClose();
  }
  const pick = (party: PickedParty) => {
    onPick(party);
    close();
  };

  return (
    <Sheet
      open={open}
      onClose={close}
      title={isAdding ? t("newCustomer") : title}
      isList={!isAdding}
      footer={!isAdding && <Button icon={UserPlusIcon} label={t("newCustomer")} onPress={() => setAdding(true)} />}
    >
      {isAdding ? (
        <NewCustomer typed={search.trim()} onAdded={pick} />
      ) : (
        <>
          <View style={{ padding: 16 }}>
            <Field label={t("findCustomer")} value={search} onChangeText={setSearch} />
          </View>
          <FlatList
            data={searchParties(parties, search)}
            keyExtractor={(party) => party.id}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item: party }) => <Row title={party.name} text={party.phone && ltr(party.phone)} end={<Balance paisa={party.balance} />} onPress={() => pick(party)} />}
            ListEmptyComponent={
              <T center tone="soft" style={{ padding: 24 }}>
                {tCommon("nothingFound")}
              </T>
            }
          />
        </>
      )}
    </Sheet>
  );
}

function NewCustomer({ typed, onAdded }: { typed: string; onAdded: (party: PickedParty) => void }) {
  const tCommon = useTranslations("Common");
  const tKhata = useTranslations("Khata");
  const start: { name?: string; phone?: string } = newPartyFrom(typed);
  // Made here, so that a second try never adds the same person twice.
  const [id] = useState(uuidv7);
  const [name, setName] = useState(start.name ?? "");
  const [phone, setPhone] = useState(start.phone ?? "");
  const { save, isSaving, error } = useSave();

  async function add() {
    const body = { id, name: name.trim(), phone: phone.trim() || null };
    if (await save("POST", "/api/v1/parties/quick", body)) onAdded({ ...body, balance: 0, priceListId: null, creditDays: null });
  }

  return (
    <>
      <Field label={tKhata("name")} value={name} onChangeText={setName} autoFocus={!name} />
      <Field label={tKhata("phone")} optionalText={tCommon("optional")} value={phone} onChangeText={setPhone} isLtr keyboardType="phone-pad" autoFocus={Boolean(name)} />
      <ErrorNote error={error} />
      <Button look="main" big label={isSaving ? tCommon("saving") : tCommon("save")} disabled={isSaving || !name.trim()} onPress={add} />
    </>
  );
}
