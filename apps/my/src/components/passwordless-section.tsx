"use client";

import { apiFetch } from "@/lib/client-api";
import { buttonCls } from "./ui";
import { useCallback, useEffect, useState } from "react";
import type { PasswordlessEntry } from "@/lib/zitadel-types";
import { CopyIcon, MailIcon } from "./icons";

type Toast = { kind: "ok" | "err"; text: string } | null;

/** Passwordless (magic link) section: create / email a one-time sign-in link
 *  and manage existing passwordless methods. The link is served by the
 *  Rightful ID login service and completes sign-in without a password. */
export function PasswordlessSection() {
  const [entries, setEntries] = useState<PasswordlessEntry[]>([]);
  const [toast, setToast] = useState<Toast>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [link, setLink] = useState<string | null>(null);
  const [expiration, setExpiration] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await apiFetch("/api/me/passwordless");
      if (res.ok) {
        const data = await res.json();
        setEntries(data.entries ?? []);
      }
    } catch {
      // ignore — non-critical
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function register() {
    setBusy("register");
    setToast(null);
    setLink(null);
    setExpiration(null);
    try {
      const res = await apiFetch("/api/me/passwordless", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "register" }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? "failed");
      const data = await res.json();
      setLink(data.link ?? null);
      setExpiration(data.expiration ?? null);
      setToast({ kind: "ok", text: "Registration link created — open it (or copy it) to finish setup." });
    } catch {
      setToast({ kind: "err", text: "Could not create the registration link." });
    } finally {
      setBusy(null);
    }
  }

  async function send() {
    setBusy("send");
    setToast(null);
    try {
      const res = await apiFetch("/api/me/passwordless", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "send" }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? "failed");
      setToast({ kind: "ok", text: "Magic link sent — check your inbox and open it to sign in." });
    } catch {
      setToast({ kind: "err", text: "Could not send the link." });
    } finally {
      setBusy(null);
    }
  }

  async function remove(tokenId: string) {
    setBusy("remove");
    setToast(null);
    try {
      const res = await apiFetch("/api/me/passwordless", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tokenId }),
      });
      if (!res.ok) throw new Error("failed");
      setEntries((e) => e.filter((x) => x.id !== tokenId));
      setToast({ kind: "ok", text: "Passwordless method removed." });
    } catch {
      setToast({ kind: "err", text: "Could not remove the method." });
    } finally {
      setBusy(null);
    }
  }

  function copyLink() {
    if (!link) return;
    navigator.clipboard?.writeText(link).then(
      () => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      },
      () => {},
    );
  }

  const ghostCls = buttonCls.secondary;
  const btnCls = buttonCls.accent;

  return (
    <section className="rounded-xl border border-line bg-surface p-5 shadow-low sm:p-6">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent-muted text-accent-fg">
          <MailIcon className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-base font-semibold tracking-tight text-fg">Passwordless sign-in</h2>
          <p className="mt-0.5 text-sm text-fg-muted">
            Sign in with a secure magic link sent to your email — no password needed.
          </p>
        </div>
      </div>

      {toast && (
        <p
          className={
            toast.kind === "ok"
              ? "mt-5 rounded-lg bg-ok-muted px-4 py-2.5 text-sm font-medium text-accent-fg"
              : "mt-5 rounded-lg bg-danger-muted px-4 py-2.5 text-sm font-medium text-danger-fg"
          }
          role="status"
        >
          {toast.text}
        </p>
      )}

      <div className="mt-5 flex flex-wrap gap-2">
        <button type="button" className={ghostCls} disabled={busy !== null} onClick={register}>
          {busy === "register" ? "Creating…" : "Create magic link"}
        </button>
        <button type="button" className={btnCls} disabled={busy !== null} onClick={send}>
          {busy === "send" ? "Sending…" : "Email me the link"}
        </button>
      </div>

      {link && (
        <div className="mt-4 rounded-lg bg-muted p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-fg-muted">Your one-time sign-in link</p>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
            <code className="min-w-0 flex-1 truncate rounded-lg border border-line bg-surface px-3 py-2.5 font-mono text-xs text-fg-muted">
              {link}
            </code>
            <div className="flex shrink-0 gap-2">
              <button type="button" onClick={copyLink} className="flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3.5 py-2.5 text-xs font-semibold text-fg-muted transition hover:bg-hover hover:text-fg">
                <CopyIcon className="h-3.5 w-3.5" />
                {copied ? "Copied" : "Copy"}
              </button>
              <a
                href={link}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl bg-inverted px-3.5 py-2.5 text-xs font-semibold text-on-inverted transition hover:bg-inverted/90"
              >
                Open link
              </a>
            </div>
          </div>
          <p className="mt-2.5 text-xs text-fg-muted">
            Single-use and time-limited{expiration ? ` (expires ${new Date(expiration).toLocaleString()})` : ""}. Open it on this
            device to finish sign-in.
          </p>
        </div>
      )}

      {entries.length > 0 && (
        <div className="mt-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-fg-muted">Registered methods</p>
          <ul className="mt-3 space-y-2">
            {entries.map((e) => (
              <li
                key={e.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-line bg-surface px-4 py-2.5"
              >
                <span className="flex items-center gap-2 truncate text-sm font-medium text-fg">
                  <MailIcon className="h-4 w-4 shrink-0 text-accent-fg" />
                  {e.displayName || e.id || "Passwordless method"}
                </span>
                <button
                  type="button"
                  className="text-xs font-semibold text-danger-fg underline-offset-2 hover:underline disabled:opacity-50"
                  disabled={busy !== null}
                  onClick={() => e.id && remove(e.id)}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}