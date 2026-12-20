"use client";

import { apiFetch } from "@/lib/client-api";
import { useCallback, useEffect, useState } from "react";
import { describeUserAgent, type UserChange, type UserSession } from "@/lib/zitadel-types";
import { ConfirmDialog, RowMenu, useToast } from "./feedback";
import { ActivityIcon, GlobeIcon, LogoutIcon, MonitorIcon, RefreshIcon, SmartphoneIcon } from "./icons";
import { brandText, buttonCls, Card, EmptyState, Notice, StatusPill, tableCls } from "./ui";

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
  const [pendingRevoke, setPendingRevoke] = useState<{ id: string; label: string } | null>(null);
  const notify = useToast();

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
      if (res.ok) {
        setSessions((s) => s.filter((x) => x.id !== sessionId));
        setPendingRevoke(null);
        notify("ok", "Session signed out.");
      } else {
        setRevokeError(true);
        notify("err", "Could not sign out that session. Please try again.");
      }
    } catch {
      setRevokeError(true);
      notify("err", "Could not sign out that session. Please try again.");
    } finally {
      setRevoking(null);
    }
  }

  const tabBtn = (active: boolean) =>
    `inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-sm transition-colors ${
      active ? "bg-surface font-medium text-fg shadow-low" : "text-fg-muted hover:text-fg"
    }`;

  const count = (n: number, active: boolean) => (
    <span
      className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-medium ${
        active ? "bg-accent-muted text-accent-fg" : "bg-muted text-fg-muted"
      }`}
    >
      {n}
    </span>
  );

  return (
    <section aria-label="Activity">
      <h2 className="sr-only">Activity</h2>
      {/* toolbar: segmented view switch + refresh */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 rounded-lg border border-line bg-muted p-1" role="tablist" aria-label="Activity view">
          <button
            type="button"
            role="tab"
            id="tab-changes"
            aria-controls="panel-activity"
            aria-selected={tab === "changes"}
            className={tabBtn(tab === "changes")}
            onClick={() => setTab("changes")}
          >
            Recent changes
            {!loading && count(changes.length, tab === "changes")}
          </button>
          <button
            type="button"
            role="tab"
            id="tab-sessions"
            aria-controls="panel-activity"
            aria-selected={tab === "sessions"}
            className={tabBtn(tab === "sessions")}
            onClick={() => setTab("sessions")}
          >
            Active sessions
            {!loading && count(sessions.length, tab === "sessions")}
          </button>
        </div>
        <button type="button" onClick={load} disabled={loading} className={buttonCls.secondary}>
          <RefreshIcon className="h-4 w-4" />
          Refresh
        </button>
      </div>

      {loadError && !loading && (
        <Notice tone="error" title="Some activity could not be loaded" className="mt-4">
          <button type="button" onClick={load} className="font-semibold underline underline-offset-2">
            Try again
          </button>
        </Notice>
      )}
      {revokeError && (
        <Notice tone="error" className="mt-4">
          Could not sign out that session. Please try again.
        </Notice>
      )}

      <div
        id="panel-activity"
        role="tabpanel"
        aria-labelledby={tab === "changes" ? "tab-changes" : "tab-sessions"}
        className="mt-4"
      >
        <Card padded={false}>
          {loading ? (
            <div className="p-5 sm:p-6" aria-busy="true">
              <div className="space-y-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="skeleton h-12" style={{ animationDelay: `${i * 80}ms` }} />
                ))}
              </div>
              <span className="sr-only" role="status">
                Loading activity…
              </span>
            </div>
          ) : tab === "changes" ? (
            changes.length === 0 ? (
              <EmptyState icon={<ActivityIcon className="h-5 w-5" />} title="No recent activity" className="!py-14">
                Changes to your account will show up here.
              </EmptyState>
            ) : (
              <ol className="px-5 py-2 sm:px-6">
                {changes.map((c, i) => (
                  <li key={i} className="relative flex gap-4 py-3">
                    {/* timeline rail */}
                    {i < changes.length - 1 && (
                      <span aria-hidden className="absolute left-[7px] top-7 h-[calc(100%-12px)] w-px bg-line" />
                    )}
                    <span aria-hidden className="relative mt-1.5 flex h-[15px] w-[15px] shrink-0 items-center justify-center">
                      <span className="h-[15px] w-[15px] rounded-full bg-accent-muted" />
                      <span className="absolute h-[7px] w-[7px] rounded-full bg-accent" />
                    </span>
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-fg">
                          {brandText(c.eventType?.localizedMessage || c.eventType?.key) || "Change"}
                        </p>
                        {c.editorDisplayName && (
                          <p className="mt-0.5 truncate text-xs text-fg-muted">by {brandText(c.editorDisplayName)}</p>
                        )}
                      </div>
                      {c.changeDate && (
                        <time dateTime={c.changeDate} className="shrink-0 text-xs text-fg-muted">
                          {new Date(c.changeDate).toLocaleString()}
                        </time>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            )
          ) : sessions.length === 0 ? (
            <EmptyState icon={<MonitorIcon className="h-5 w-5" />} title="No active sessions" className="!py-14">
              You are not signed in anywhere else right now.
            </EmptyState>
          ) : (
            <table className={tableCls.table}>
              <thead>
                <tr>
                  <th scope="col" className={tableCls.th}>
                    Device
                  </th>
                  <th scope="col" className={`${tableCls.th} hidden md:table-cell`}>
                    Signed in
                  </th>
                  <th scope="col" className={`${tableCls.th} hidden lg:table-cell`}>
                    IP address
                  </th>
                  <th scope="col" className={`${tableCls.th} hidden sm:table-cell`}>
                    Status
                  </th>
                  <th scope="col" className={`${tableCls.th} w-14 text-right`}>
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {sessions.map((s) => {
                  const label = brandText(describeUserAgent(s.userAgent));
                  const Icon = label ? deviceIcon(label) : GlobeIcon;
                  const when = s.creationDate ? new Date(s.creationDate).toLocaleString() : "";
                  const name = label || "Unknown device";
                  return (
                    <tr key={s.id} className={tableCls.row}>
                      <td className={tableCls.td}>
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-fg-muted">
                            <Icon className="h-[18px] w-[18px]" />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-medium text-fg" title={label || undefined}>
                              {name}
                            </p>
                            <p className="truncate text-xs text-fg-muted md:hidden">
                              {when}
                              {s.userAgent?.ip ? ` · ${s.userAgent.ip}` : ""}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className={`${tableCls.td} hidden whitespace-nowrap text-fg-muted md:table-cell`}>{when || "—"}</td>
                      <td className={`${tableCls.td} hidden font-mono text-xs text-fg-muted lg:table-cell`}>
                        {s.userAgent?.ip || "—"}
                      </td>
                      <td className={`${tableCls.td} hidden sm:table-cell`}>
                        <StatusPill tone="ok">Active</StatusPill>
                      </td>
                      <td className={`${tableCls.td} text-right`}>
                        <RowMenu
                          label={`Actions for ${name}`}
                          items={[
                            {
                              label: "Sign out this session",
                              icon: <LogoutIcon />,
                              danger: true,
                              disabled: revoking === s.id,
                              onSelect: () => setPendingRevoke({ id: s.id, label: name }),
                            },
                          ]}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </Card>
      </div>

      <ConfirmDialog
        open={pendingRevoke !== null}
        tone="danger"
        title="Sign out this session?"
        description={
          pendingRevoke
            ? `${pendingRevoke.label} will be signed out of Rightful ID. If it is this device, you will need to sign in again.`
            : undefined
        }
        confirmLabel="Sign out session"
        busyLabel="Signing out…"
        busy={pendingRevoke !== null && revoking === pendingRevoke.id}
        onConfirm={() => pendingRevoke && revoke(pendingRevoke.id)}
        onClose={() => setPendingRevoke(null)}
      />
    </section>
  );
}
