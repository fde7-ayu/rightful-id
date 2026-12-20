"use client";

import { useCallback, useEffect, useState } from "react";
import type { IdpLink } from "@/lib/zitadel";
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

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/me/idps");
      if (res.ok) {
        const data = await res.json();
        setLinks(data.links ?? []);
      }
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
      const res = await fetch("/api/me/idps", {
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
    "rounded-xl border border-black/[0.08] bg-white px-4 py-2 text-sm font-semibold text-[#161615]/70 transition hover:bg-[#f6f6f4] hover:text-[#161615] disabled:opacity-50";

  return (
    <section className="rounded-3xl border border-black/[0.08] bg-white p-6 shadow-[0_1px_2px_rgba(22,22,21,0.05),0_12px_32px_-16px_rgba(22,22,21,0.14)] md:p-8">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0a0a0a] to-[#13694b] text-white">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
          </svg>
        </span>
        <div>
          <h2 className="text-lg font-bold tracking-tight text-[#161615]">Connected providers</h2>
          <p className="mt-0.5 text-sm text-[#161615]/50">External sign-in providers linked to your account.</p>
        </div>
      </div>

      {toast && (
        <p
          className={
            toast.kind === "ok"
              ? "mt-5 rounded-2xl bg-[#e7f3ee] px-4 py-2.5 text-sm font-medium text-[#13694b]"
              : "mt-5 rounded-2xl bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-700"
          }
          role="status"
        >
          {toast.text}
        </p>
      )}

      {loading ? (
        <div className="mt-6 space-y-3">
          {[0, 1].map((i) => (
            <div key={i} className="h-[72px] animate-pulse rounded-2xl bg-[#f6f6f4]" />
          ))}
        </div>
      ) : links.length === 0 ? (
        <div className="mt-6 flex flex-col items-center gap-3 rounded-2xl border border-dashed border-black/[0.12] bg-[#f6f6f4]/60 px-6 py-10 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#161615]/40 shadow-sm">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
              <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
            </svg>
          </span>
          <p className="text-sm font-semibold text-[#161615]">No social connections yet</p>
          <p className="max-w-sm text-xs text-[#161615]/50">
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
                className="flex items-center gap-4 rounded-2xl border border-black/[0.08] bg-white p-4 shadow-[0_1px_2px_rgba(22,22,21,0.04)] transition hover:border-[#13694b]/30 hover:shadow-md"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-black/[0.06] bg-[#f6f6f4] text-[#161615]">
                  <ProviderGlyph brand={l.idpBrand} type={l.idpType} idpName={l.idpName} idpDisplayName={l.idpDisplayName} className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-[#161615]">{name}</p>
                  <p className="mt-0.5 truncate text-xs text-[#161615]/45">
                    {l.displayName || l.userName || l.externalId || "Linked account"}
                  </p>
                </div>
                {confirming === key ? (
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      className="rounded-xl bg-[#c14b41] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#a83e35] disabled:opacity-50"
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
                    className="shrink-0 rounded-xl border border-black/[0.08] px-3.5 py-2 text-xs font-semibold text-[#161615]/55 transition hover:border-rose-300 hover:bg-rose-50 hover:text-[#c14b41]"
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