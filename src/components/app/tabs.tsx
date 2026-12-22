"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** Links between pages that belong together. */
export function Tabs({ label, tabs }: { label: string; tabs: { href: string; text: string }[] }) {
  const path = usePathname();
  return (
    <nav aria-label={label} className="no-print -mx-4 mb-5 flex gap-1 slide-row px-4 md:mx-0 md:px-0">
      {tabs.map((tab) => {
        const isOpen = path === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={isOpen ? "page" : undefined}
            className={`flex min-h-11 shrink-0 items-center rounded-xl px-4 font-medium whitespace-nowrap ${isOpen ? "bg-ink text-white" : "hover:bg-line/60"}`}
          >
            {tab.text}
          </Link>
        );
      })}
    </nav>
  );
}
