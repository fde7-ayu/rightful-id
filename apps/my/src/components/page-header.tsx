import type { ReactNode } from "react";

/** Page header: title, one-line muted description and actions on the right
 *  (primary action as a solid button, secondary actions outlined). */
export function PanelHeader({
  title,
  description,
  actions,
  children,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  /** Optional content under the title row, e.g. overview tiles. */
  children?: ReactNode;
  /** @deprecated kept for older call sites; navigation lives in the sidebar. */
  backHref?: string;
}) {
  return (
    <header className="mb-6 md:mb-8">
      <div className="flex flex-wrap items-start gap-x-4 gap-y-3">
        <div className="min-w-0 flex-1 basis-64">
          <h1 className="text-2xl font-semibold tracking-tight text-fg md:text-[26px] md:leading-8">{title}</h1>
          {description && <p className="mt-1.5 max-w-2xl text-sm text-fg-muted">{description}</p>}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {children && <div className="mt-6">{children}</div>}
    </header>
  );
}
