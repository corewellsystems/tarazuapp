import Link from "next/link";

type Look = "main" | "second" | "quiet" | "danger" | "dark";
type Size = "normal" | "small";

const looks: Record<Look, string> = {
  main: "cream-box text-ink hover:border-ink",
  dark: "bg-ink text-white hover:bg-ink-soft",
  second: "border border-line-strong bg-surface text-ink hover:border-ink",
  quiet: "text-ink hover:bg-canvas",
  danger: "border border-owed bg-surface text-owed hover:bg-owed hover:text-white",
};

const sizes: Record<Size, string> = {
  normal: "min-h-12 px-5",
  small: "min-h-10 px-3.5 text-sm",
};

type LookProps = { look?: Look; size?: Size };

function classes({ look = "second", size = "normal" }: LookProps, extra = "") {
  return [
    "inline-flex items-center justify-center gap-2 rounded-xl font-semibold whitespace-nowrap transition-colors",
    "disabled:cursor-not-allowed disabled:border-transparent disabled:bg-line disabled:bg-none disabled:text-soft",
    looks[look],
    sizes[size],
    extra,
  ].join(" ");
}

/** Use one "main" button per screen. */
export function Button({ look, size, className, ...props }: LookProps & React.ComponentProps<"button">) {
  return <button type="button" className={classes({ look, size }, className)} {...props} />;
}

export function LinkButton({ look, size, className, ...props }: LookProps & React.ComponentProps<typeof Link>) {
  return <Link className={classes({ look, size }, className)} {...props} />;
}
