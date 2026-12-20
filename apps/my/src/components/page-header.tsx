import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronRightIcon } from "./icons";

export type Crumb = { label: string; href?: string };

/**
 * Page header, as in the references: a muted breadcrumb, the title with the
 * page actions on the right (primary as a solid ink button, others outlined),
 * a one-line description, and optional content underneath (summary tiles,
 * in-page links). The breadcrumb defaults to "My account › {title}".
 */
export function PanelHeader({
  title,
  description,
  actions,
  children,
  breadcrumb,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  /** Optional content under the title row, e.g. overview tiles. */
  children?: ReactNode;
  /** Trail above the title; the last item is the current page. */
  breadcrumb?: Crumb[];
  /** @deprecated kept for older call sites; navigation lives in the sidebar. */
  backHref?: string;
}) {
  const trail = breadcrumb ?? [{ label: "My account", href: "/account" }, { label: title }];
  return (
    <header className="mb-6 md:mb-8">
      <nav aria-label="Breadcrumb" className="mb-3">
        <ol className="flex min-w-0 flex-wrap items-center gap-1 text-[13px]">
          {trail.map((c, i) => {
            const last = i === trail.length - 1;
            return (
              <li key={`${c.label}-${i}`} className="flex min-w-0 items-center gap-1">
                {i > 0 && <ChevronRightIcon className="h-3.5 w-3.5 shrink-0 text-fg-subtle" />}
                {last || !c.href ? (
                  <span
                    aria-current={last ? "page" : undefined}
                    className={`truncate ${last ? "font-medium text-fg" : "text-fg-muted"}`}
                  >
                    {c.label}
                  </span>
                ) : (
                  <Link href={c.href} className="truncate rounded text-fg-muted transition-colors hover:text-fg">
                    {c.label}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
      <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
        <div className="min-w-0 flex-1 basis-64">
          <h1 className="text-2xl font-semibold tracking-tight text-fg md:text-[26px] md:leading-8">{title}</h1>
          {description && <p className="mt-1.5 max-w-2xl text-sm leading-5 text-fg-muted">{description}</p>}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {children && <div className="mt-6">{children}</div>}
    </header>
  );
}

/** In-page jump links under a page header (e.g. the Security sections). */
export function SectionLinks({ links, label = "On this page" }: { links: { href: string; label: string }[]; label?: string }) {
  return (
    <nav aria-label={label} className="-mx-1 overflow-x-auto px-1 pb-1">
      <ul className="flex w-max gap-1.5">
        {links.map((l) => (
          <li key={l.href}>
            <a
              href={l.href}
              className="inline-flex h-8 items-center rounded-full border border-line bg-surface px-3 text-[13px] font-medium text-fg-muted transition-colors hover:bg-hover hover:text-fg"
            >
              {l.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
