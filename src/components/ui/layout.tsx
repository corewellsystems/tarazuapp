/** Small building blocks that every page uses, so all pages look like one product. */

export function PageHeader(props: { title: string; text?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <header className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div>
        <h1 className="text-2xl font-semibold">{props.title}</h1>
        {props.text && <div className="text-soft">{props.text}</div>}
      </div>
      {props.children && <div className="flex flex-wrap items-center gap-2.5">{props.children}</div>}
    </header>
  );
}

export function Panel({ title, action, className = "", children }: { title?: string; action?: React.ReactNode; className?: string; children: React.ReactNode }) {
  return (
    <section className={`rounded-2xl border border-line bg-surface shadow-card ${className}`}>
      {title && (
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-2">
          <h2 className="text-lg font-semibold">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

/** What to do when there is nothing here yet. */
export function Empty({ text, children }: { text: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-4 px-5 py-12 text-center">
      <p className="max-w-sm text-soft">{text}</p>
      {children}
    </div>
  );
}

type Tone = "plain" | "good" | "bad" | "warn";
const tones: Record<Tone, string> = {
  plain: "bg-canvas text-soft",
  good: "bg-paid-tint text-paid",
  bad: "bg-owed-tint text-owed",
  warn: "bg-brass-tint text-ink",
};

export function Badge({ tone = "plain", children }: { tone?: Tone; children: React.ReactNode }) {
  return (
    <span className={`inline-flex items-center rounded-lg px-2 py-0.5 text-sm font-medium whitespace-nowrap ${tones[tone]}`}>
      {children}
    </span>
  );
}

export type Column<Row> = {
  title: string;
  cell: (row: Row) => React.ReactNode;
  /** Numbers line up at the end of the column. */
  number?: boolean;
  /** Left out on phones, where space is tight. */
  wideOnly?: boolean;
};

/** Rows of records. Scrolls sideways inside its own box if it is too wide. */
export function Table<Row>(props: {
  columns: Column<Row>[];
  rows: Row[];
  rowKey: (row: Row) => string;
  footer?: React.ReactNode[];
  faded?: (row: Row) => boolean;
}) {
  const { columns, rows, rowKey, footer, faded } = props;
  const place = (column: Column<Row>) =>
    `px-3 first:ps-5 last:pe-5 ${column.number ? "text-end tabular-nums" : "text-start"} ${column.wideOnly ? "max-md:hidden" : ""}`;
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b border-line text-sm text-soft">
            {columns.map((column) => (
              <th key={column.title} scope="col" className={`py-2.5 font-medium ${place(column)}`}>
                {column.title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={rowKey(row)} className={`border-b border-line last:border-0 hover:bg-canvas/60 ${faded?.(row) ? "text-soft line-through" : ""}`}>
              {columns.map((column) => (
                <td key={column.title} className={`py-3 ${place(column)}`}>
                  {column.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        {footer && (
          <tfoot>
            <tr className="border-t-2 border-ink font-semibold">
              {columns.map((column, index) => (
                <td key={column.title} className={`py-3 ${place(column)}`}>
                  {footer[index]}
                </td>
              ))}
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}

/** One important number with its name. */
export function Figure(props: { label: string; children: React.ReactNode; note?: React.ReactNode; tone?: "good" | "bad" }) {
  const colour = props.tone === "good" ? "text-paid" : props.tone === "bad" ? "text-owed" : "";
  return (
    <div className="@container rounded-2xl border border-line bg-surface px-4 py-4 shadow-card sm:px-5">
      <p className="text-sm text-soft">{props.label}</p>
      {/* A long amount gets smaller instead of leaving its box. */}
      <p className={`text-[clamp(0.9rem,11cqi,1.375rem)] leading-(--leading-title) font-semibold tabular-nums ${colour}`}>{props.children}</p>
      {props.note && <p className="text-sm text-soft">{props.note}</p>}
    </div>
  );
}
