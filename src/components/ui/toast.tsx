"use client";

import { CheckCircleIcon } from "@phosphor-icons/react";
import { createContext, useCallback, useContext, useRef, useState } from "react";

const ToastContext = createContext<(text: string) => void>(() => {});

/** Shows a short "it worked" message for a few seconds. */
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [text, setText] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const box = useRef<HTMLDivElement>(null);

  const show = useCallback((next: string) => {
    clearTimeout(timer.current);
    setText(next);
    // Opening it again puts it above a dialog that is open. Old browsers do not know this.
    box.current?.hidePopover?.();
    box.current?.showPopover?.();
    timer.current = setTimeout(() => setText(""), 3500);
  }, []);

  return (
    <ToastContext value={show}>
      {children}
      <div
        ref={box}
        popover="manual"
        role="status"
        className="pointer-events-none fixed inset-x-0 top-auto bottom-20 z-50 flex w-auto justify-center overflow-visible bg-transparent px-4 md:bottom-6"
      >
        {text && (
          <p className="flex items-center gap-2 rounded-xl bg-ink px-4 py-2.5 font-medium text-white shadow-raised">
            <CheckCircleIcon size={20} weight="fill" className="text-cream" />
            {text}
          </p>
        )}
      </div>
    </ToastContext>
  );
}
