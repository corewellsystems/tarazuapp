"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type NavLinkProps = { href: string; className: string; activeClassName: string; children: React.ReactNode };

/** A menu link that knows when its page, or a page inside it, is open. */
export function NavLink({ href, className, activeClassName, children }: NavLinkProps) {
  const path = usePathname();
  const isActive = href === "/app" ? path === href : path === href || path.startsWith(`${href}/`);
  return (
    <Link href={href} aria-current={isActive ? "page" : undefined} className={`${className} ${isActive ? activeClassName : ""}`}>
      {children}
    </Link>
  );
}
