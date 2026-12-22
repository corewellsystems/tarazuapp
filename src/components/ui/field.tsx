import { useId } from "react";

const control =
  "min-h-12 w-full rounded-xl border border-line-strong bg-surface px-3.5 text-base " +
  "hover:border-soft aria-invalid:border-2 aria-invalid:border-owed disabled:bg-canvas disabled:text-soft";

type FrameProps = { label: string; hint?: string; error?: string; optionalText?: string; className?: string };

/** A label, a control, and one line under it. The error replaces the hint and says how to fix it. */
function Frame(props: FrameProps & { children: (control: React.AriaAttributes & { id: string }) => React.ReactNode }) {
  const id = useId();
  const note = props.error ?? props.hint;
  return (
    <div className={props.className}>
      <label htmlFor={id} className="mb-1 block font-medium">
        {props.label}
        {props.optionalText && <span className="ms-1.5 text-sm font-normal text-soft">({props.optionalText})</span>}
      </label>
      {props.children({
        id,
        "aria-invalid": props.error ? true : undefined,
        "aria-describedby": note ? `${id}-note` : undefined,
      })}
      {note && (
        <p id={`${id}-note`} className={`mt-1 text-sm ${props.error ? "text-owed" : "text-soft"}`}>
          {note}
        </p>
      )}
    </div>
  );
}

function splitFrame<P extends FrameProps>({ label, hint, error, optionalText, className, ...rest }: P) {
  return { frame: { label, hint, error, optionalText, className }, rest };
}

export function Field(props: FrameProps & React.ComponentProps<"input">) {
  const { frame, rest } = splitFrame(props);
  return <Frame {...frame}>{(aria) => <input {...aria} {...rest} className={control} />}</Frame>;
}

export function TextareaField(props: FrameProps & React.ComponentProps<"textarea">) {
  const { frame, rest } = splitFrame(props);
  return <Frame {...frame}>{(aria) => <textarea rows={3} {...aria} {...rest} className={`${control} py-2.5`} />}</Frame>;
}

export type Option = { value: string; label: string };

export function SelectField(props: FrameProps & React.ComponentProps<"select"> & { options: Option[]; emptyLabel?: string }) {
  const { frame, rest } = splitFrame(props);
  const { options, emptyLabel, ...select } = rest;
  return (
    <Frame {...frame}>
      {(aria) => (
        <select {...aria} {...select} className={control}>
          {emptyLabel !== undefined && <option value="">{emptyLabel}</option>}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      )}
    </Frame>
  );
}

/** An on/off switch with its meaning beside it. */
export function ToggleField(props: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <label className={`flex min-h-12 cursor-pointer items-start gap-3 py-1.5 ${props.className ?? ""}`}>
      <input
        type="checkbox"
        role="switch"
        checked={props.checked}
        disabled={props.disabled}
        onChange={(event) => props.onChange(event.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden
        className="relative mt-0.5 h-7 w-12 shrink-0 rounded-full bg-line-strong transition-colors after:absolute after:start-1 after:top-1 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-transform peer-checked:bg-ink peer-checked:after:translate-x-5 peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink rtl:peer-checked:after:-translate-x-5 motion-reduce:transition-none motion-reduce:after:transition-none"
      />
      <span>
        <span className="block font-medium">{props.label}</span>
        {props.hint && <span className="block text-sm text-soft">{props.hint}</span>}
      </span>
    </label>
  );
}
