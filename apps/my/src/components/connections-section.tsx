"use client";

import { apiFetch } from "@/lib/client-api";
import { Notice } from "./ui";
import { useCallback, useEffect, useState } from "react";
import type { IdpLink } from "@/lib/zitadel-types";
import { ProviderGlyph, providerDisplayName } from "./provider-icons";

type Toast = { kind: "ok" | "err"; text: string } | null;

/** Social connections: external identity providers linked to the account
 *  (Google, Apple, GitHub, …) with brand icons, friendly names and unlink. */
export function ConnectionsSection() {
  const [links, setLinks] = useState<IdpLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<Toast>(null);
  const [confirming, setConfirming] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [loadError, setLoadError] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const res = await apiFetch("/api/me/idps");
      if (res.ok) {
        const data = await res.json();
        setLinks(data.links ?? []);
      } else {
        setLoadError(true);
      }
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function unlink(l: IdpLink) {
    // Zitadel calls the linked user id `userId` on link objects; fall back
    // through both names so unlink always carries it.
    const linkedUserId = l.linkedUserId ?? l.userId;
    const key = `${l.idpId}:${linkedUserId}`;
    setBusy(key);
    setToast(null);
    try {
      const res = await apiFetch("/api/me/idps", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idpId: l.idpId, linkedUserId }),
      });
      if (!res.ok) throw new Error("failed");
      setLinks((prev) => prev.filter((x) => x !== l));
      setToast({ kind: "ok", text: `${providerDisplayName(l)} unlinked.` });
      setConfirming(null);
    } catch {
      setToast({ kind: "err", text: "Could not unlink the provider." });
    } finally {
      setBusy(null);
    }
  }

  const btnGhost =
    "rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-fg-muted transition hover:bg-hover hover:text-fg disabled:opacity-50";

  return (
    <section className="rounded-xl border border-line bg-surface p-5 shadow-low sm:p-6">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent-muted text-accent-fg">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
          </svg>
        </span>
        <div>
          <h2 className="text-base font-semibold tracking-tight text-fg">Connected providers</h2>
          <p className="mt-0.5 text-sm text-fg-muted">External sign-in providers linked to your account.</p>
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

      {loading ? (
        <div className="mt-6 space-y-3" role="status" aria-label="Loading connections">
          {[0, 1].map((i) => (
            <div key={i} className="skeleton h-[72px]" />
          ))}
        </div>
      ) : loadError ? (
        <Notice tone="error" title="Could not load your connections" className="mt-6">
          <button type="button" onClick={load} className="font-semibold underline underline-offset-2">
            Try again
          </button>
        </Notice>
      ) : links.length === 0 ? (
        <div className="mt-6 flex flex-col items-center gap-3 rounded-lg border border-dashed border-line-strong bg-muted px-6 py-10 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-surface text-fg-muted shadow-low">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
              <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
            </svg>
          </span>
          <p className="text-sm font-semibold text-fg">No social connections yet</p>
          <p className="max-w-sm text-xs text-fg-muted">
            Link Google, Apple, GitHub and more during sign-in to get into your account in one tap.
          </p>
        </div>
      ) : (
        <ul className="mt-6 grid gap-3 lg:grid-cols-2">
          {links.map((l, i) => {
            const key = `${l.idpId}:${l.linkedUserId ?? l.userId}`;
            const name = providerDisplayName(l);
            return (
              <li
                key={i}
                className="flex items-center gap-4 rounded-lg border border-line bg-surface p-4 shadow-low transition hover:border-accent/30 hover:shadow-low"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-line bg-muted text-fg">
                  <ProviderGlyph brand={l.idpBrand} type={l.idpType} idpName={l.idpName} idpDisplayName={l.idpDisplayName} className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-fg">{name}</p>
                  <p className="mt-0.5 truncate text-xs text-fg-muted">
                    {l.displayName || l.userName || l.externalId || "Linked account"}
                  </p>
                </div>
                {confirming === key ? (
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      className="rounded-xl bg-danger px-3.5 py-2 text-xs font-semibold text-on-danger transition hover:bg-danger-hover disabled:opacity-50"
                      disabled={busy === key}
                      onClick={() => unlink(l)}
                    >
                      {busy === key ? "Unlinking…" : "Yes, unlink"}
                    </button>
                    <button type="button" className={btnGhost + " !px-3 !py-2 !text-xs"} onClick={() => setConfirming(null)}>
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="shrink-0 rounded-xl border border-line px-3.5 py-2 text-xs font-semibold text-fg-muted transition hover:border-danger-line hover:bg-danger-muted hover:text-danger-fg"
                    onClick={() => setConfirming(key)}
                  >
                    Unlink
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}