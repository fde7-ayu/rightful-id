"use client";

import Link from "next/link";
import { RMark } from "./brand";
import { AlertCircleIcon, InfoIcon } from "./icons";
import { buttonCls } from "./ui";

type Action = { label: string; href?: string; onClick?: () => void };

/** Full-page message (sign-in error, crash): brand lock-up over one card. */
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
    <main className="flex min-h-dvh flex-col items-center justify-center bg-canvas px-4 py-10">
      <div className="w-full max-w-[420px]">
        <div className="mb-6 flex items-center justify-center gap-2.5">
          <RMark className="h-5 w-6 text-fg" />
          <span className="text-base font-semibold tracking-tight text-fg">
            Rightful <span className="text-accent-fg">ID</span>
          </span>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-6 shadow-med sm:p-8">
          <span
            aria-hidden
            className={
              "flex h-11 w-11 items-center justify-center rounded-full " +
              (tone === "error" ? "bg-danger-muted text-danger-fg" : "bg-accent-muted text-accent-fg")
            }
          >
            {tone === "error" ? <AlertCircleIcon className="h-5 w-5" /> : <InfoIcon className="h-5 w-5" />}
          </span>
          <h1 className="mt-5 text-xl font-semibold tracking-tight text-fg">{title}</h1>
          <p className="mt-2 text-sm leading-relaxed text-fg-muted" role={tone === "error" ? "alert" : undefined}>
            {message}
          </p>
          {detail && (
            <p className="mt-4 rounded-lg border border-line bg-muted px-3 py-2 font-mono text-xs text-fg-muted">{detail}</p>
          )}
          {(action || secondary) && (
            <div className="mt-6 flex flex-col gap-2 sm:flex-row">
              {action && <ActionButton action={action} primary />}
              {secondary && <ActionButton action={secondary} />}
            </div>
          )}
        </div>
        <p className="mt-6 text-center text-xs text-fg-subtle">Your account, securely managed with Rightful ID.</p>
      </div>
    </main>
  );
}

function ActionButton({ action, primary }: { action: Action; primary?: boolean }) {
  const cls = `${primary ? buttonCls.primary : buttonCls.secondary} !h-10 flex-1`;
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
