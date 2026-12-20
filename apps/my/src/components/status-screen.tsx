"use client";

import Link from "next/link";
import { RMark } from "./brand";

type Action = { label: string; href?: string; onClick?: () => void };

/** Full-page message (sign-in error, crash) on the Craft Science canvas. */
export function StatusScreen({
  tone = "neutral",
  title,
  message,
  detail,
  action,
  secondary,
}: {
  tone?: "neutral" | "error";
  title: string;
  message: string;
  detail?: string;
  action?: Action;
  secondary?: Action;
}) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-canvas px-4 py-10">
      <div className="w-full max-w-md rounded-xl border border-line bg-surface p-6 shadow-med sm:p-8">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-inverted text-on-inverted">
            <RMark className="h-4 w-5" />
          </span>
          <span className="text-[15px] font-semibold tracking-tight text-fg">
            Rightful <span className="text-accent-fg">ID</span>
          </span>
        </div>
        <h1
          className={
            "mt-6 text-xl font-semibold tracking-tight " + (tone === "error" ? "text-danger-fg" : "text-fg")
          }
        >
          {title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-fg-muted" role={tone === "error" ? "alert" : undefined}>
          {message}
        </p>
        {detail && <p className="mt-3 font-mono text-xs text-fg-subtle">{detail}</p>}
        {(action || secondary) && (
          <div className="mt-6 flex flex-col gap-2 sm:flex-row">
            {action && <ActionButton action={action} primary />}
            {secondary && <ActionButton action={secondary} />}
          </div>
        )}
      </div>
    </main>
  );
}

function ActionButton({ action, primary }: { action: Action; primary?: boolean }) {
  const cls = primary
    ? "inline-flex flex-1 items-center justify-center rounded-lg bg-inverted px-4 py-2.5 text-sm font-semibold text-on-inverted transition hover:opacity-90"
    : "inline-flex flex-1 items-center justify-center rounded-lg border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-fg transition hover:bg-hover";
  if (action.href) {
    // Plain <a>: /login is a route handler, not a page, so no client routing.
    return action.href.startsWith("/account") ? (
      <Link href={action.href} className={cls}>
        {action.label}
      </Link>
    ) : (
      <a href={action.href} className={cls}>
        {action.label}
      </a>
    );
  }
  return (
    <button type="button" onClick={action.onClick} className={cls}>
      {action.label}
    </button>
  );
}
