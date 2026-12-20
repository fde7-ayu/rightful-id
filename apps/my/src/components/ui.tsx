import type { ReactNode } from "react";

/**
 * Shared building blocks so every page looks and behaves the same: buttons,
 * inputs, cards, settings rows, status pills, stat tiles, notices and
 * loading/empty states. Server-safe (no hooks): interactive pieces such as
 * toasts, dialogs and row menus live in feedback.tsx.
 * Colours come only from Craft Science tokens (see globals.css).
 */

const btnBase =
  "inline-flex h-9 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-3.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50";

export const buttonCls = {
  /** Main action: solid ink (inverts in dark mode). */
  primary: `${btnBase} bg-inverted text-on-inverted hover:opacity-90`,
  /** Brand green. Kept for older call sites; prefer primary for main actions. */
  accent: `${btnBase} bg-accent text-on-accent hover:bg-accent-hover`,
  /** Secondary action: outlined. */
  secondary: `${btnBase} border border-line bg-surface text-fg shadow-[0_1px_0_var(--color-border)] hover:bg-hover`,
  /** Quiet action (cancel, tertiary). */
  ghost: `${btnBase} text-fg-muted hover:bg-hover hover:text-fg`,
  /** Destructive secondary action. */
  danger: `${btnBase} border border-danger-line bg-surface text-danger-fg hover:bg-danger-muted`,
  /** Destructive confirm. */
  dangerSolid: `${btnBase} bg-danger text-on-danger hover:bg-danger-hover`,
} as const;

/** Small square icon button (row actions, close buttons). */
export const iconButtonCls =
  "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-fg-muted transition-colors hover:bg-hover hover:text-fg disabled:cursor-not-allowed disabled:opacity-50";

export const inputCls =
  "h-10 w-full rounded-lg border border-line bg-input px-3 text-sm text-fg shadow-[0_1px_0_var(--color-border)] transition-colors placeholder:text-fg-subtle hover:border-line-strong focus:border-accent focus:outline-none disabled:opacity-60";

export const selectCls = `${inputCls} appearance-none pr-9`;

export const labelCls = "mb-1.5 block text-[13px] font-medium text-fg";

/** Replace the upstream product name in text that comes from the identity
 *  API (event messages, names), so users only ever see "Rightful ID".
 *  Display only: never use it on ids, URLs or values that are sent back. */
export function brandText(value: string | undefined | null): string {
  if (!value) return "";
  return value.replace(/zitadel/gi, "Rightful ID");
}

/** Plain white card with a hairline border, as in the reference panels. */
export function Card({
  children,
  className = "",
  id,
  label,
  labelledBy,
  padded = true,
}: {
  children: ReactNode;
  className?: string;
  /** Anchor for in-page links (scroll-margin keeps it clear of the top). */
  id?: string;
  label?: string;
  labelledBy?: string;
  padded?: boolean;
}) {
  return (
    <section
      id={id}
      aria-label={label}
      aria-labelledby={labelledBy}
      className={`scroll-mt-6 rounded-xl border border-line bg-surface ${padded ? "p-5 sm:p-6" : ""} ${className}`}
    >
      {children}
    </section>
  );
}

/** Card title bar: title, muted description, optional action on the right. */
export function CardHeader({
  id,
  icon,
  title,
  description,
  action,
  className = "",
}: {
  id?: string;
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`rid-card-head flex flex-wrap items-start gap-3 border-b border-line px-5 py-4 sm:px-6 ${className}`}>
      {icon && <IconChip>{icon}</IconChip>}
      <div className="min-w-0 flex-1">
        <h2 id={id} className="text-[15px] font-semibold tracking-tight text-fg">
          {title}
        </h2>
        {description && <p className="mt-0.5 text-[13px] leading-5 text-fg-muted">{description}</p>}
      </div>
      {action && <div className="flex shrink-0 flex-wrap items-center gap-2">{action}</div>}
    </div>
  );
}

/** Kept for older call sites: a header without the bottom border. */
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
  return <CardHeader icon={icon} title={title} description={description} action={action} className="!border-b-0 !p-0" />;
}

/** Settings row: label and description on the left, controls on the right. */
export function SettingsRow({
  label,
  description,
  htmlFor,
  children,
  className = "",
}: {
  label: ReactNode;
  description?: ReactNode;
  htmlFor?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rid-row grid gap-3 border-t border-line px-5 py-5 first:border-t-0 sm:px-6 md:grid-cols-[minmax(0,260px)_minmax(0,1fr)] md:gap-8 ${className}`}
    >
      <div className="min-w-0">
        {htmlFor ? (
          <label htmlFor={htmlFor} className="text-sm font-medium text-fg">
            {label}
          </label>
        ) : (
          <p className="text-sm font-medium text-fg">{label}</p>
        )}
        {description && <div className="mt-1 text-[13px] leading-5 text-fg-muted">{description}</div>}
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/** Small tinted square that holds an icon. */
export function IconChip({
  children,
  tone = "neutral",
  size = "md",
}: {
  children: ReactNode;
  tone?: "neutral" | "accent" | "danger" | "warn" | "info";
  size?: "sm" | "md";
}) {
  const toneCls = {
    neutral: "border border-line bg-surface text-fg-muted",
    accent: "bg-accent-muted text-accent-fg",
    danger: "bg-danger-muted text-danger-fg",
    warn: "bg-warn-muted text-warn-fg",
    info: "bg-info-muted text-info-fg",
  }[tone];
  const sizeCls = size === "sm" ? "h-8 w-8 rounded-lg" : "h-9 w-9 rounded-lg";
  return <span className={`flex shrink-0 items-center justify-center ${sizeCls} ${toneCls}`}>{children}</span>;
}

const pillTone = {
  ok: "bg-ok-muted text-ok-fg ring-ok-line",
  warn: "bg-warn-muted text-warn-fg ring-transparent",
  danger: "bg-danger-muted text-danger-fg ring-danger-line",
  info: "bg-info-muted text-info-fg ring-transparent",
  neutral: "bg-muted text-fg-muted ring-line",
} as const;

const dotTone = {
  ok: "bg-accent",
  warn: "bg-warn",
  danger: "bg-danger",
  info: "bg-info-fg",
  neutral: "bg-fg-subtle",
} as const;

export type PillTone = keyof typeof pillTone;

/** Soft status pill with a dot (or an icon), as in the reference tables. */
export function StatusPill({
  tone = "neutral",
  icon,
  children,
  className = "",
}: {
  tone?: PillTone;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex h-6 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs font-medium ring-1 ring-inset ${pillTone[tone]} ${className}`}
    >
      {icon ?? <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${dotTone[tone]}`} />}
      {children}
    </span>
  );
}

/** Overview tile: icon chip and muted label on top, the value below (text or
 *  a status pill) and an optional one-line hint, as in the reference stat rows. */
export function StatTile({
  icon,
  label,
  value,
  hint,
  tone = "neutral",
}: {
  icon: ReactNode;
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  tone?: "neutral" | "accent" | "danger" | "warn" | "info";
}) {
  return (
    <div className="flex min-w-0 flex-col gap-3 rounded-xl border border-line bg-surface p-4">
      <div className="flex min-w-0 items-center gap-2.5">
        <IconChip tone={tone} size="sm">
          {icon}
        </IconChip>
        <p className="truncate text-[13px] font-medium text-fg-muted">{label}</p>
      </div>
      <div className="min-w-0">
        <div className="flex min-h-7 items-center truncate text-lg font-semibold tracking-tight text-fg">{value}</div>
        {hint && <div className="mt-0.5 truncate text-xs text-fg-muted">{hint}</div>}
      </div>
    </div>
  );
}

const noticeTone = {
  info: "border-line bg-muted text-fg",
  ok: "border-ok-line bg-ok-muted text-ok-fg",
  warn: "border-transparent bg-warn-muted text-warn-fg",
  error: "border-danger-line bg-danger-muted text-danger-fg",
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
      className={`rounded-xl border px-4 py-3 text-sm ${noticeTone[tone]} ${className}`}
    >
      {title && <p className="font-semibold">{title}</p>}
      {children && <div className={title ? "mt-0.5 opacity-90" : ""}>{children}</div>}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  children,
  className = "",
}: {
  icon?: ReactNode;
  title: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex flex-col items-center gap-2 px-6 py-10 text-center ${className}`}>
      {icon && (
        <span className="mb-1 flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-surface text-fg-muted shadow-low">
          {icon}
        </span>
      )}
      <p className="text-sm font-semibold text-fg">{title}</p>
      {children && <div className="max-w-sm text-[13px] leading-5 text-fg-muted">{children}</div>}
    </div>
  );
}

/** Placeholder rows while data loads. */
export function SkeletonRows({ rows = 3, label = "Loading", className = "" }: { rows?: number; label?: string; className?: string }) {
  return (
    <div role="status" aria-label={label} className={`space-y-2 ${className}`}>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="skeleton h-12 w-full" style={{ animationDelay: `${i * 90}ms` }} />
      ))}
      <span className="sr-only">{label}…</span>
    </div>
  );
}

/** Header and body cell classes for the reference-style tables. */
export const tableCls = {
  table: "w-full border-separate border-spacing-0 text-left text-sm",
  th: "h-10 border-b border-line bg-thead px-4 text-xs font-medium text-fg-muted first:pl-5 last:pr-5 sm:first:pl-6 sm:last:pr-6",
  td: "h-14 border-b border-line px-4 align-middle first:pl-5 last:pr-5 sm:first:pl-6 sm:last:pr-6",
  row: "transition-colors hover:bg-hover [&:last-child>td]:border-b-0 [&:last-child>td:first-child]:rounded-bl-xl [&:last-child>td:last-child]:rounded-br-xl",
} as const;

/** Humanize role keys: IAM_OWNER -> "Instance Owner", ORG_USER_MANAGER -> "Org User Manager". */
export function humanizeRole(key: string): string {
  return brandText(key)
    .replace(/^IAM_/i, "INSTANCE_")
    .toLowerCase()
    .split(/[_\s]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
