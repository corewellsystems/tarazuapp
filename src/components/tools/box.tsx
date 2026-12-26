import { useSyncExternalStore } from "react";

/** Small pieces that the free tools share, so that they look like one set. */

const never = () => () => {};
/** False on the server, and in the browser until this page's code is running. */
export const useIsRunning = () => useSyncExternalStore(never, () => true, () => false);

/**
 * Holds one tool. It opens when the page is running, with its boxes made anew. Otherwise
 * a figure typed before that, or put back by the browser after "Back", would stand in its
 * box without being counted.
 */
export function ToolBox({ children }: { children: React.ReactNode }) {
  const isRunning = useIsRunning();
  return (
    <div key={String(isRunning)} inert={!isRunning} className="rounded-3xl border border-line bg-surface p-5 shadow-raised sm:p-8">
      {children}
    </div>
  );
}

/** Ready-made values. One press fills the box above them. */
export function Chips<Value extends string | number>({ values, chosen, say, onChoose }: { values: readonly Value[]; chosen?: Value; say: (value: Value) => React.ReactNode; onChoose: (value: Value) => void }) {
  return (
    <div className="mt-2.5 flex flex-wrap gap-2">
      {values.map((value) => (
        <button
          key={value}
          type="button"
          aria-pressed={value === chosen}
          onClick={() => onChoose(value)}
          className="min-h-11 rounded-xl border border-line-strong px-3 text-sm font-semibold hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white"
        >
          {say(value)}
        </button>
      ))}
    </div>
  );
}

/** The answer of a tool, large, with its name above it. */
export function Answer({ name, tone = "", children }: { name: string; tone?: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl cream-box px-5 py-4">
      <p>{name}</p>
      <p aria-live="polite" className={`text-2xl font-bold tabular-nums ${tone}`}>
        {children}
      </p>
    </div>
  );
}

/** Two columns that belong together, such as rupees and grams. */
export function PairTable({ head, rows }: { head: [React.ReactNode, React.ReactNode]; rows: [React.ReactNode, React.ReactNode][] }) {
  return (
    <table className="w-full tabular-nums">
      <thead>
        <tr className="border-b-2 border-ink">
          <th scope="col" className="py-2 text-start font-semibold">
            {head[0]}
          </th>
          <th scope="col" className="py-2 text-end font-semibold">
            {head[1]}
          </th>
        </tr>
      </thead>
      <tbody className="divide-y divide-line">
        {rows.map(([name, value], index) => (
          <tr key={index}>
            <td className="py-2">{name}</td>
            <td className="py-2 text-end font-semibold">{value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
