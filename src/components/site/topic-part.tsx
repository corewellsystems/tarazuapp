import { ArrowRightIcon, CheckIcon, XIcon } from "@phosphor-icons/react/ssr";
import type { TopicPart as Part } from "@/messages/topics";
import { PlanTable } from "./plan-table";
import { useSitePath } from "./site-path";
import { heading } from "./style";

/** One part of a public page: its heading on one side, and what it says on the other. */
export function TopicPart({ part: { title, text, steps, points, limits, rows, table, withPlans, next } }: { part: Part<string> }) {
  const to = useSitePath();
  return (
    <section className={`grid gap-x-14 gap-y-6 py-14 lg:py-20 ${withPlans ? "" : "lg:grid-cols-[1fr_1.6fr]"}`}>
      <h2 className={heading}>{title}</h2>
      <div className="min-w-0 space-y-6 text-lg">
        {text && <p className="max-w-2xl">{text}</p>}
        {steps && (
          <ol className="space-y-4">
            {steps.map((step, index) => (
              <li key={step} className="flex gap-4">
                <span className="grid size-9 shrink-0 place-items-center rounded-full cream-box font-semibold">{index + 1}</span>
                <span className="pt-1">{step}</span>
              </li>
            ))}
          </ol>
        )}
        {points && (
          <ul className="space-y-3">
            {points.map((point) => (
              <li key={point} className="flex gap-3">
                <CheckIcon size={20} weight="bold" className="mt-1.5 shrink-0 text-paid" />
                {point}
              </li>
            ))}
          </ul>
        )}
        {limits && (
          <ul className="space-y-3">
            {limits.map((limit) => (
              <li key={limit} className="flex gap-3">
                <XIcon size={20} weight="bold" className="mt-1.5 shrink-0 text-owed" />
                {limit}
              </li>
            ))}
          </ul>
        )}
        {rows && (
          <dl className="border-t border-line-strong">
            {rows.map(([name, value]) => (
              <div key={name} className="grid gap-x-8 gap-y-1 border-b border-line-strong py-4 sm:grid-cols-[1fr_1.5fr]">
                <dt className="font-semibold">{name}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        )}
        {table && <Table table={table} />}
        {withPlans && <PlanTable />}
        {next && (
          <a href={to(next[1])} className="inline-flex min-h-11 items-center gap-2 font-semibold underline underline-offset-4">
            {next[0]}
            <ArrowRightIcon size={18} className="shrink-0 rtl:-scale-x-100" />
          </a>
        )}
      </div>
    </section>
  );
}

function Table({ table: [head, ...rows] }: { table: readonly (readonly string[])[] }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
      <table className="w-full text-start text-base">
        <thead className="bg-ink text-white">
          <tr>
            {head!.map((name) => (
              <th key={name} scope="col" className="px-4 py-3 text-start font-semibold">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line align-top">
          {rows.map((cells) => (
            <tr key={cells.join()}>
              {cells.map((cell, index) =>
                index === 0 ? (
                  <th key={index} scope="row" className="px-4 py-3 text-start font-semibold">
                    {cell}
                  </th>
                ) : (
                  <td key={index} className="px-4 py-3">
                    {cell}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
