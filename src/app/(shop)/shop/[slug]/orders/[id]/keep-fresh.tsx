"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Reads the order again every minute while the page is being looked at. */
export function KeepFresh() {
  const router = useRouter();
  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, 60_000);
    return () => clearInterval(timer);
  }, [router]);
  return null;
}
