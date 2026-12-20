"use client";

import { useCallback, useEffect, useState } from "react";
import type { UserChange, UserSession } from "@/lib/zitadel";
import {
  ActivityIcon,
  CheckIcon,
  ClockIcon,
  GlobeIcon,
  MonitorIcon,
  SmartphoneIcon,
  TrashIcon,
} from "./icons";

/** Very small heuristics to pick a device icon from the user-agent string. */
function deviceIcon(ua?: string) {
  const s = (ua ?? "").toLowerCase();
  if (/mac|windows|linux|chromebook|x11/.test(s) && !/android|iphone|ipad/.test(s)) {
    return MonitorIcon;
  }
  if (/android|iphone|ipad|mobile|tablet/.test(s)) {
    return SmartphoneIcon;
  }
  return GlobeIcon;
}

/** Account activity: recent changes plus active sessions, both revocable. */
export function ActivitySection() {
  const [changes, setChanges] = useState<UserChange[]>([]);
  const [sessions, setSessions] = useState<UserSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"changes" | "sessions">("changes");
  const [revoking, setRevoking] = useState<string | null>(null);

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
    setRevoking(sessionId);
    try {
      const res = await fetch("/api/me/sessions", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
      });
      if (res.ok) setSessions((s) => s.filter((x) => x.id !== sessionId));
    } catch {
      // ignore
    } finally {
      setRevoking(null);
    }
  }

  const tabBtn = (active: boolean) =>
    active
      ? "rounded-full bg-[#0a0a0a] px-4 py-2 text-sm font-semibold text-white shadow-[0_2px_8px_rgba(10,10,10,0.22)]"
      : "rounded-full px-4 py-2 text-sm font-medium text-[#161615]/55 transition hover:bg-black/[0.04] hover:text-[#161615]";

  return (
    <section aria-label="Activity">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold tracking-tight text-[#0a0a0a] md:text-xl">Activity</h3>
          <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-[#161615]/55">
            Recent account changes and the devices currently signed in.
          </p>
        </div>
        {/* segmented tabs */}
        <div
          className="flex shrink-0 gap-1 rounded-full border border-black/[0.08] bg-white p-1 shadow-[0_1px_2px_rgba(22,22,21,0.04)]"
          role="tablist"
          aria-label="Activity view"
        >
          <button type="button" role="tab" aria-selected={tab === "changes"} className={tabBtn(tab === "changes")} onClick={() => setTab("changes")}>
            Recent changes
          </button>
          <button type="button" role="tab" aria-selected={tab === "sessions"} className={tabBtn(tab === "sessions")} onClick={() => setTab("sessions")}>
            Active sessions
            {sessions.length > 0 && (
              <span className="ml-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#13694b]/10 px-1.5 text-[11px] font-bold text-[#13694b]">
                {sessions.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-24 animate-pulse rounded-3xl border border-black/[0.06] bg-[#f6f6f4]"
              style={{ animationDelay: `${i * 80}ms` }}
            />
          ))}
        </div>
      ) : tab === "changes" ? (
        changes.length === 0 ? (
          <EmptyState icon={<ActivityIcon className="h-6 w-6" />} title="No recent activity" text="Changes to your account will show up here." />
        ) : (
          <ol className="relative mt-6 space-y-3 before:absolute before:bottom-2 before:left-[19px] before:top-2 before:w-px before:bg-black/[0.08]">
            {changes.map((c, i) => (
              <li key={i} className="relative flex items-start gap-4">
                <span className="relative z-10 mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-black/[0.08] bg-white text-[#13694b] shadow-[0_1px_2px_rgba(22,22,21,0.05)]">
                  <CheckIcon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1 rounded-2xl border border-black/[0.06] bg-white px-4 py-3 shadow-[0_1px_2px_rgba(22,22,21,0.04)] transition hover:border-black/[0.12] hover:shadow-sm">
                  <p className="text-sm font-semibold text-[#0a0a0a]">
                    {c.eventType?.localizedMessage || c.eventType?.key || "Change"}
                  </p>
                  <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#161615]/50">
                    {c.changeDate && (
                      <span className="inline-flex items-center gap-1">
                        <ClockIcon className="h-3.5 w-3.5" />
                        {new Date(c.changeDate).toLocaleString()}
                      </span>
                    )}
                    {c.editorDisplayName && (
                      <span className="inline-flex items-center gap-1">
                        <span aria-hidden>·</span> by {c.editorDisplayName}
                      </span>
                    )}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        )
      ) : sessions.length === 0 ? (
        <EmptyState icon={<MonitorIcon className="h-6 w-6" />} title="No active sessions" text="You are not signed in anywhere else right now." />
      ) : (
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {sessions.map((s) => {
            const Icon = deviceIcon(s.user_agent?.description);
            return (
              <li
                key={s.id}
                className="flex flex-col justify-between gap-3 rounded-3xl border border-black/[0.08] bg-white p-4 shadow-[0_1px_2px_rgba(22,22,21,0.04)] transition hover:border-black/[0.14] hover:shadow-[0_8px_24px_-12px_rgba(22,22,21,0.14)]"
              >
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#f6f6f4] text-[#161615]/55">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[#0a0a0a]" title={s.user_agent?.description}>
                      {s.user_agent?.description || "Unknown device"}
                    </p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs text-[#161615]/50">
                      {s.creationDate && <span>{new Date(s.creationDate).toLocaleString()}</span>}
                      {s.user_agent?.ip && (
                        <>
                          <span aria-hidden>·</span>
                          <span className="font-mono">{s.user_agent.ip}</span>
                        </>
                      )}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={revoking === s.id}
                  onClick={() => revoke(s.id)}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[#c14b41]/20 bg-white px-3.5 py-2 text-xs font-semibold text-[#c14b41] transition hover:border-[#c14b41]/45 hover:bg-[#fdf1f0] disabled:opacity-50"
                >
                  <TrashIcon className="h-3.5 w-3.5" />
                  {revoking === s.id ? "Revoking…" : "Revoke session"}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function EmptyState({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <div className="mt-6 flex flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-black/[0.12] bg-[#f6f6f4]/60 px-6 py-14 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#161615]/40 shadow-[0_1px_2px_rgba(22,22,21,0.05)]">
        {icon}
      </span>
      <div>
        <p className="text-sm font-semibold text-[#0a0a0a]">{title}</p>
        <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#161615]/50">{text}</p>
      </div>
    </div>
  );
}