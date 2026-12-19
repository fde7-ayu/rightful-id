"use client";

import { useCallback, useEffect, useState } from "react";
import type { IdpLink } from "@/lib/zitadel";

/** Linked external identity providers (Google, GitHub, …). */
export function ConnectionsSection() {
  const [links, setLinks] = useState<IdpLink[]>([]);
  const [loading, setLoading] = useState(true);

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

  async function unlink(idpId: string, linkedUserId: string) {
    try {
      const res = await fetch("/api/me/idps", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idpId, linkedUserId }),
      });
      if (res.ok) setLinks((l) => l.filter((x) => x.idpId !== idpId || x.linkedUserId !== linkedUserId));
    } catch {
      // ignore
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 p-6">
      <h3 className="text-base font-bold text-slate-900">Connected providers</h3>
      <p className="mt-1 text-sm text-slate-500">
        External sign-in providers linked to your account.
      </p>

      {loading ? (
        <p className="mt-6 text-sm text-slate-400">Loading…</p>
      ) : links.length === 0 ? (
        <p className="mt-6 text-sm text-slate-400">
          No external providers are linked. You can connect one during sign-in.
        </p>
      ) : (
        <ul className="mt-5 space-y-3">
          {links.map((l, i) => (
            <li key={i} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-4 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-800">
                  {l.idpName || l.idpDisplayName || l.idpId || "Provider"}
                </p>
                {l.displayName && <p className="mt-0.5 text-xs text-slate-400">{l.displayName}</p>}
              </div>
              <button
                type="button"
                className="shrink-0 text-xs font-semibold text-rose-500 underline-offset-2 hover:underline"
                onClick={() => l.idpId && l.linkedUserId && unlink(l.idpId, l.linkedUserId)}
              >
                Unlink
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}