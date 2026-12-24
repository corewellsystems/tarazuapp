"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/layout";
import { useToast } from "@/components/ui/toast";
import { useSave } from "@/lib/api";
import { useErrorText } from "@/logic/use-error-text";
import type { EmployeeRow } from "@/server/services/payroll";

const choices = ["present", "half", "absent", "leave"] as const;
type Status = (typeof choices)[number];
const colours: Record<Status, string> = {
  present: "bg-paid text-white",
  half: "cream-box text-ink",
  absent: "bg-owed text-white",
  leave: "bg-ink text-white",
};

/** One day for everyone. People are present unless someone says otherwise. */
export function AttendanceForm({ people, firstDay, lastDay }: { people: EmployeeRow[]; firstDay: string; lastDay: string }) {
  const t = useTranslations("Payroll");
  const tCommon = useTranslations("Common");
  const errorText = useErrorText();
  const toast = useToast();
  const { save, isSaving, error } = useSave();
  const [day, setDay] = useState(lastDay);
  const [changed, setChanged] = useState<Record<string, Status>>({});

  const here = people.filter((person) => person.joinedOn <= day && (!person.leftOn || person.leftOn >= day));
  const statusOf = (person: EmployeeRow): Status => changed[person.id] ?? person.days.find((one) => one.day === day)?.status ?? "present";

  async function submit() {
    const done = await save("POST", "/api/v1/payroll/attendance", {
      day,
      people: here.map((person) => ({ employeeId: person.id, status: statusOf(person) })),
    });
    if (done !== null) toast(tCommon("saved"));
  }

  return (
    <Panel
      title={t("attendance")}
      action={
        <input
          type="date"
          aria-label={tCommon("date")}
          value={day}
          min={firstDay}
          max={lastDay}
          onChange={(event) => {
            if (!event.target.value) return;
            setDay(event.target.value);
            setChanged({});
          }}
          className="min-h-11 rounded-xl border border-line-strong bg-surface px-3"
        />
      }
    >
      <p className="px-5 pt-4 text-soft">{t("attendanceText")}</p>
      <ul className="divide-y divide-line">
        {here.map((person) => (
          <li key={person.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-3">
            <span className="font-semibold">{person.name}</span>
            <div role="group" aria-label={person.name} className="grid grid-cols-4 gap-1 rounded-xl border border-line bg-canvas p-1 max-sm:w-full">
              {choices.map((choice) => {
                const isOn = statusOf(person) === choice;
                return (
                  <button
                    key={choice}
                    type="button"
                    aria-pressed={isOn}
                    onClick={() => setChanged((old) => ({ ...old, [person.id]: choice }))}
                    className={`min-h-10 rounded-lg px-2 text-sm font-medium sm:min-w-24 ${isOn ? colours[choice] : "text-soft hover:text-ink"}`}
                  >
                    {t(choice)}
                  </button>
                );
              })}
            </div>
          </li>
        ))}
      </ul>
      <div className="border-t border-line p-5">
        {error && (
          <p role="alert" className="mb-4 rounded-xl bg-owed-tint px-4 py-2.5 text-owed">
            {errorText(error)}
          </p>
        )}
        <Button look="dark" disabled={isSaving || here.length === 0} onClick={submit}>
          {isSaving ? tCommon("saving") : t("saveAttendance")}
        </Button>
      </div>
    </Panel>
  );
}
