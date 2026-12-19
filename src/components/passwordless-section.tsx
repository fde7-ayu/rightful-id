"use client";

import { useCallback, useEffect, useState } from "react";
import type { PasswordlessEntry } from "@/lib/zitadel";

type Toast = { kind: "ok" | "err"; text: string } | null;

/** Passwordless (email link) section: generate a registration link, send it,
 *  and manage existing passwordless methods. */
export function PasswordlessSection() {
  const [entries, setEntries] = useState<PasswordlessEntry[]>([]);
  const [toast, setToast] = useState<Toast>(null);
  const [busy, setBusy] = useState(false);
  const [link, setLink] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/me/passwordless");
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
    setBusy(true);
    setToast(null);
    setLink(null);
    try {
      const res = await fetch("/api/me/passwordless", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "register" }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? "failed");
      const data = await res.json();
      setLink(data.link ?? null);
      setToast({ kind: "ok", text: "Registration link created. Open it to finish setup." });
    } catch {
      setToast({ kind: "err", text: "Could not create the registration link." });
    } finally {
      setBusy(false);
    }
  }

  async function send() {
    setBusy(true);
    setToast(null);
    try {
      const res = await fetch("/api/me/passwordless", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "send" }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? "failed");
      setToast({ kind: "ok", text: "Registration link sent to your email." });
    } catch {
      setToast({ kind: "err", text: "Could not send the link." });
    } finally {
      setBusy(false);
    }
  }

  async function remove(tokenId: string) {
    setBusy(true);
    setToast(null);
    try {
      const res = await fetch("/api/me/passwordless", {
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
      setBusy(false);
    }
  }

  const ghostCls =
    "rounded-xl border-2 border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-[#13694b]/40 hover:text-[#13694b] disabled:opacity-50";

  return (
    <div className="rounded-2xl border border-slate-200 p-6">
      <h3 className="text-base font-bold text-slate-900">Passwordless sign-in</h3>
      <p className="mt-1 text-sm text-slate-500">
        Sign in with a secure link sent to your email — no password needed.
      </p>

      {toast && (
        <p
          className={
            toast.kind === "ok"
              ? "mt-4 rounded-xl bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-700"
              : "mt-4 rounded-xl bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-700"
          }
          role="status"
        >
          {toast.text}
        </p>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className={ghostCls} disabled={busy} onClick={register}>
          {busy ? "Working…" : "Create registration link"}
        </button>
        <button type="button" className={ghostCls} disabled={busy} onClick={send}>
          Email me the link
        </button>
      </div>

      {link && (
        <div className="mt-3 rounded-xl bg-slate-50 p-4">
          <p className="text-xs text-slate-500">Open this link to finish passwordless setup:</p>
          <a
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 block break-all text-sm font-medium text-[#13694b] underline-offset-2 hover:underline"
          >
            {link}
          </a>
        </div>
      )}

      {entries.length > 0 && (
        <ul className="mt-4 space-y-2">
          {entries.map((e) => (
            <li key={e.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-4 py-2.5">
              <span className="truncate text-sm font-medium text-slate-700">{e.displayName || e.id || "Passwordless method"}</span>
              <button
                type="button"
                className="text-xs font-semibold text-rose-500 underline-offset-2 hover:underline disabled:opacity-50"
                disabled={busy}
                onClick={() => e.id && remove(e.id)}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}