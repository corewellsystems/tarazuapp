"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

/**
 * Prints one thing, such as a receipt, without the rest of the page. Put `area`
 * anywhere on the page and call `print` with what should come out.
 */
export function usePrint() {
  const [content, setContent] = useState<React.ReactNode>(null);

  useEffect(() => {
    if (!content) return;
    const finish = () => setContent(null);
    window.addEventListener("afterprint", finish);
    // The Urdu font may still be loading the first time.
    void document.fonts.ready.then(() => window.print());
    return () => window.removeEventListener("afterprint", finish);
  }, [content]);

  return {
    print: setContent,
    area: content ? createPortal(<div className="print-only">{content}</div>, document.body) : null,
  };
}
