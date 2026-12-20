"use client";

import { apiFetch } from "@/lib/client-api";
import { Notice } from "./ui";
import { useCallback, useEffect, useState } from "react";
import { describeUserAgent, type UserChange, type UserSession } from "@/lib/zitadel-types";
import {
  ActivityIcon,
  CheckIcon,
  ClockIcon,
  GlobeIcon,
  MonitorIcon,
  SmartphoneIcon,
  TrashIcon,
} from "./icons";

/** Pick a device icon from the parsed device label ("Chrome on Linux", "Safari on iPhone", ...). */
function deviceIcon(label: string) {
  const s = label.toLowerCase();
  if (/iphone|ipad|android|ios|mobile|tablet/.test(s)) {
    return SmartphoneIcon;
  }
  return MonitorIcon;
}

/** Account activity: recent changes plus active sessions, both revocable. */
export function ActivitySection() {
  const [changes, setChanges] = useState<UserChange[]>([]);
  const [sessions, setSessions] = useState<UserSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"changes" | "sessions">("changes");
  const [revoking, setRevoking] = useState<string | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [revokeError, setRevokeError] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const [chRes, seRes] = await Promise.all([apiFetch("/api/me/changes?limit=30"), apiFetch("/api/me/sessions")]);
      if (!chRes.ok || !seRes.ok) setLoadError(true);
      const ch = chRes.ok ? await chRes.json() : { changes: [] };
      const se = seRes.ok ? await seRes.json() : { sessions: [] };
      setChanges(ch.changes ?? []);
      setSessions(se.sessions ?? []);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function revoke(sessionId: string) {
    setRevoking(sessionId);
    setRevokeError(false);
    try {
      const res = await apiFetch("/api/me/sessions", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
      });
      if (res.ok) setSessions((s) => s.filter((x) => x.id !== sessionId));
      else setRevokeError(true);
    } catch {
      setRevokeError(true);
    } finally {
      setRevoking(null);
    }
  }

  const tabBtn = (active: boolean) =>
    active
      ? "rounded-md bg-inverted px-3.5 py-1.5 text-sm font-semibold text-on-inverted"
      : "rounded-md px-3.5 py-1.5 text-sm font-medium text-fg-muted transition hover:bg-hover hover:text-fg";

  return (
    <section aria-label="Activity">
      <div className="flex flex-wrap items-center justify-end gap-3">
        <h2 className="sr-only">Activity</h2>
        {/* segmented tabs */}
        <div
          className="flex shrink-0 gap-1 rounded-lg border border-line bg-surface p-1"
          role="tablist"
          aria-label="Activity view"
        >
          <button type="button" role="tab" aria-selected={tab === "changes"} className={tabBtn(tab === "changes")} onClick={() => setTab("changes")}>
            Recent changes
          </button>
          <button type="button" role="tab" aria-selected={tab === "sessions"} className={tabBtn(tab === "sessions")} onClick={() => setTab("sessions")}>
            Active sessions
            {sessions.length > 0 && (
              <span className="ml-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-accent-muted px-1.5 text-xs font-semibold text-accent-fg">
                {sessions.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {loadError && !loading && (
        <Notice tone="error" title="Some activity could not be loaded" className="mt-6">
          <button type="button" onClick={load} className="font-semibold underline underline-offset-2">
            Try again
          </button>
        </Notice>
      )}
      {revokeError && (
        <Notice tone="error" className="mt-6">
          Could not sign out that session. Please try again.
        </Notice>
      )}

      {loading ? (
        <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="skeleton h-24"
              style={{ animationDelay: `${i * 80}ms` }}
            />
          ))}
        </div>
      ) : tab === "changes" ? (
        changes.length === 0 ? (
          <EmptyState icon={<ActivityIcon className="h-6 w-6" />} title="No recent activity" text="Changes to your account will show up here." />
        ) : (
          <ol className="relative mt-6 space-y-3 before:absolute before:bottom-2 before:left-[19px] before:top-2 before:w-px before:bg-pressed">
            {changes.map((c, i) => (
              <li key={i} className="relative flex items-start gap-4">
                <span className="relative z-10 mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-accent-fg shadow-low">
                  <CheckIcon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1 rounded-lg border border-line bg-surface px-4 py-3 shadow-low transition hover:border-line-strong hover:shadow-low">
                  <p className="text-sm font-semibold text-fg">
                    {c.eventType?.localizedMessage || c.eventType?.key || "Change"}
                  </p>
                  <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-fg-muted">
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
            const label = describeUserAgent(s.userAgent);
            const Icon = label ? deviceIcon(label) : GlobeIcon;
            return (
              <li
                key={s.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-line bg-surface p-4 shadow-low transition hover:border-line-strong hover:shadow-med"
              >
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted text-fg-muted">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-fg" title={label || undefined}>
                      {label || "Unknown device"}
                    </p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs text-fg-muted">
                      {s.creationDate && <span>{new Date(s.creationDate).toLocaleString()}</span>}
                      {s.userAgent?.ip && (
                        <>
                          <span aria-hidden>·</span>
                          <span className="font-mono">{s.userAgent.ip}</span>
                        </>
                      )}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={revoking === s.id}
                  onClick={() => revoke(s.id)}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-danger-line bg-surface px-3.5 py-2 text-xs font-semibold text-danger-fg transition hover:border-danger-line hover:bg-danger-muted disabled:opacity-50"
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
    <div className="mt-6 flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-line-strong bg-muted px-6 py-14 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-surface text-fg-muted shadow-low">
        {icon}
      </span>
      <div>
        <p className="text-sm font-semibold text-fg">{title}</p>
        <p className="mt-1 max-w-sm text-xs leading-relaxed text-fg-muted">{text}</p>
      </div>
    </div>
  );
}
