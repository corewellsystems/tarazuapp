import { CaretRightIcon } from "@phosphor-icons/react/ssr";
import { Fragment } from "react";

/** Where this page stands, from the front page down. The last name is the page itself. */
export function Breadcrumbs({ trail }: { trail: { name: string; path: string }[] }) {
  const here = trail.at(-1)!;
  return (
    <nav aria-label={here.name} className="flex flex-wrap items-center gap-x-2 text-sm">
      {trail.slice(0, -1).map(({ name, path }) => (
        <Fragment key={path}>
          <a href={path} className="flex min-h-11 items-center underline underline-offset-4">
            {name}
          </a>
          <CaretRightIcon size={14} className="shrink-0 rtl:-scale-x-100" />
        </Fragment>
      ))}
      <span aria-current="page">{here.name}</span>
    </nav>
  );
}
