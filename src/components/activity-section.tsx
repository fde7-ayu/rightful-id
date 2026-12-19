"use client";

import { useCallback, useEffect, useState } from "react";
import type { UserChange, UserSession } from "@/lib/zitadel";

/** Account activity: recent changes plus active sessions, both revocable. */
export function ActivitySection() {
  const [changes, setChanges] = useState<UserChange[]>([]);
  const [sessions, setSessions] = useState<UserSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"changes" | "sessions">("changes");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [ch, se] = await Promise.all([
        fetch("/api/me/changes?limit=30").then((r) => (r.ok ? r.json() : { changes: [] })),
        fetch("/api/me/sessions").then((r) => (r.ok ? r.json() : { sessions: [] })),
      ]);
      setChanges(ch.changes ?? []);
      setSessions(se.sessions ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function revoke(sessionId: string) {
    try {
      const res = await fetch("/api/me/sessions", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
      });
      if (res.ok) setSessions((s) => s.filter((x) => x.id !== sessionId));
    } catch {
      // ignore
    }
  }

  const tabCls = (active: boolean) =>
    active
      ? "rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
      : "rounded-xl px-4 py-2 text-sm font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800";

  return (
    <div className="rounded-2xl border border-slate-200 p-6">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-base font-bold text-slate-900">Activity</h3>
        <div className="flex gap-1 rounded-xl bg-slate-50 p-1">
          <button type="button" className={tabCls(tab === "changes")} onClick={() => setTab("changes")}>
            Recent changes
          </button>
          <button type="button" className={tabCls(tab === "sessions")} onClick={() => setTab("sessions")}>
            Active sessions
          </button>
        </div>
      </div>

      {loading ? (
        <p className="mt-6 text-sm text-slate-400">Loading…</p>
      ) : tab === "changes" ? (
        changes.length === 0 ? (
          <p className="mt-6 text-sm text-slate-400">No recent activity.</p>
        ) : (
          <ul className="mt-5 space-y-3">
            {changes.map((c, i) => (
              <li key={i} className="flex items-start gap-3 border-l-2 border-[#13694b]/25 pl-4">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-800">
                    {c.eventType?.localizedMessage || c.eventType?.key || "Change"}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {c.changeDate ? new Date(c.changeDate).toLocaleString() : ""}
                    {c.editorDisplayName ? ` · by ${c.editorDisplayName}` : ""}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )
      ) : sessions.length === 0 ? (
        <p className="mt-6 text-sm text-slate-400">No active sessions.</p>
      ) : (
        <ul className="mt-5 space-y-3">
          {sessions.map((s) => (
            <li key={s.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-4 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-800">
                  {s.user_agent?.description || "Unknown device"}
                </p>
                <p className="mt-0.5 text-xs text-slate-400">
                  {s.creationDate ? new Date(s.creationDate).toLocaleString() : ""}
                  {s.user_agent?.ip ? ` · ${s.user_agent.ip}` : ""}
                </p>
              </div>
              <button
                type="button"
                className="shrink-0 text-xs font-semibold text-rose-500 underline-offset-2 hover:underline"
                onClick={() => revoke(s.id)}
              >
                Revoke
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}