"use client";

import { XIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { useEffect, useId, useRef } from "react";

type DialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  size?: "normal" | "wide";
  children: React.ReactNode;
};

/** A box over the page. On a phone it slides up from the bottom. Esc closes it. */
export function Dialog({ open, onClose, title, size = "normal", children }: DialogProps) {
  const t = useTranslations("Common");
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog?.open) dialog?.showModal();
    if (!open && dialog?.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby={titleId}
      className={`m-auto max-h-[92dvh] w-full overflow-y-auto rounded-2xl bg-surface p-0 text-ink shadow-raised backdrop:bg-ink/45 max-sm:mb-0 max-sm:max-w-none max-sm:rounded-b-none ${size === "wide" ? "sm:max-w-3xl" : "sm:max-w-lg"}`}
    >
      {open && (
        <>
          <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-line bg-surface py-2.5 ps-5 pe-2.5">
            <h2 id={titleId} className="text-lg font-semibold">
              {title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label={t("close")}
              className="grid h-11 w-11 place-items-center rounded-xl hover:bg-canvas"
            >
              <XIcon size={20} weight="bold" />
            </button>
          </div>
          <div className="p-5">{children}</div>
        </>
      )}
    </dialog>
  );
}
