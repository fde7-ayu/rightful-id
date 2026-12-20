import type { ReactNode } from "react";

/**
 * Small shared building blocks so every section looks and behaves the same:
 * cards, section headers, notices, buttons and loading/empty states.
 * Colours come only from Craft Science tokens (see globals.css).
 */

export const buttonCls = {
  /** Main action: solid ink (inverts in dark mode). */
  primary:
    "inline-flex items-center justify-center gap-2 rounded-lg bg-inverted px-4 py-2 text-sm font-semibold text-on-inverted transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50",
  /** Positive confirm (verify, save): brand green. */
  accent:
    "inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-on-accent transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50",
  /** Secondary action. */
  secondary:
    "inline-flex items-center justify-center gap-2 rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-fg transition hover:bg-hover disabled:cursor-not-allowed disabled:opacity-50",
  /** Destructive secondary action. */
  danger:
    "inline-flex items-center justify-center gap-2 rounded-lg border border-danger-line bg-surface px-4 py-2 text-sm font-semibold text-danger-fg transition hover:bg-danger-muted disabled:cursor-not-allowed disabled:opacity-50",
  /** Destructive confirm. */
  dangerSolid:
    "inline-flex items-center justify-center gap-2 rounded-lg bg-danger px-4 py-2 text-sm font-semibold text-on-danger transition hover:bg-danger-hover disabled:cursor-not-allowed disabled:opacity-50",
} as const;

export const inputCls =
  "w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-sm text-fg transition placeholder:text-fg-subtle hover:border-line-strong focus:border-accent focus:outline-none disabled:opacity-60";

export function Card({ children, className = "", label }: { children: ReactNode; className?: string; label?: string }) {
  return (
    <section aria-label={label} className={`rounded-xl border border-line bg-surface p-5 shadow-low sm:p-6 ${className}`}>
      {children}
    </section>
  );
}

export function SectionHeader({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start gap-3">
      {icon && (
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent-muted text-accent-fg">
          {icon}
        </span>
      )}
      <div className="min-w-0 flex-1">
        <h2 className="text-base font-semibold tracking-tight text-fg">{title}</h2>
        {description && <p className="mt-0.5 text-sm text-fg-muted">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

const noticeTone = {
  info: "border-line bg-muted text-fg",
  ok: "border-transparent bg-ok-muted text-ok-fg",
  warn: "border-transparent bg-warn-muted text-warn-fg",
  error: "border-transparent bg-danger-muted text-danger-fg",
} as const;

export function Notice({
  tone = "info",
  title,
  children,
  className = "",
}: {
  tone?: keyof typeof noticeTone;
  title?: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`rounded-lg border px-4 py-3 text-sm ${noticeTone[tone]} ${className}`}
    >
      {title && <p className="font-semibold">{title}</p>}
      {children && <div className={title ? "mt-0.5 opacity-90" : ""}>{children}</div>}
    </div>
  );
}

export function EmptyState({ icon, title, children }: { icon?: ReactNode; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-line bg-muted px-6 py-8 text-center">
      {icon && (
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface text-fg-subtle shadow-low">
          {icon}
        </span>
      )}
      <p className="text-sm font-semibold text-fg">{title}</p>
      {children && <div className="max-w-sm text-xs leading-relaxed text-fg-muted">{children}</div>}
    </div>
  );
}

/** Placeholder rows while data loads. */
export function SkeletonRows({ rows = 3, label = "Loading" }: { rows?: number; label?: string }) {
  return (
    <div role="status" aria-label={label} className="space-y-2">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="skeleton h-12 w-full" />
      ))}
      <span className="sr-only">{label}…</span>
    </div>
  );
}
