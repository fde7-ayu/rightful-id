"use client";

import { apiFetch } from "@/lib/client-api";
import { useCallback, useEffect, useId, useState } from "react";
import type { PasswordlessEntry } from "@/lib/zitadel-types";
import { ConfirmDialog, RowMenu, useToast } from "./feedback";
import { CheckIcon, CopyIcon, ExternalLinkIcon, MailIcon, TrashIcon, ZapIcon } from "./icons";
import { brandText, buttonCls, Card, CardHeader, EmptyState, IconChip, SettingsRow, StatusPill } from "./ui";

/** Passwordless (magic link) section: create / email a one-time sign-in link
 *  and manage existing passwordless methods. The link is served by the
 *  Rightful ID login service and completes sign-in without a password. */
export function PasswordlessSection() {
  const [entries, setEntries] = useState<PasswordlessEntry[]>([]);
  const notify = useToast();
  const [pendingRemove, setPendingRemove] = useState<{ id: string; name: string } | null>(null);
  const uid = useId();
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
      notify("ok", "Registration link created — open it (or copy it) to finish setup.");
    } catch {
      notify("err", "Could not create the registration link.");
    } finally {
      setBusy(null);
    }
  }

  async function send() {
    setBusy("send");
    try {
      const res = await apiFetch("/api/me/passwordless", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "send" }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? "failed");
      notify("ok", "Magic link sent — check your inbox and open it to sign in.");
    } catch {
      notify("err", "Could not send the link.");
    } finally {
      setBusy(null);
    }
  }

  async function remove(tokenId: string) {
    setBusy("remove");
    try {
      const res = await apiFetch("/api/me/passwordless", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tokenId }),
      });
      if (!res.ok) throw new Error("failed");
      setEntries((e) => e.filter((x) => x.id !== tokenId));
      setPendingRemove(null);
      notify("ok", "Passwordless method removed.");
    } catch {
      notify("err", "Could not remove the method.");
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

  return (
    <Card id="passwordless" padded={false} labelledBy={`${uid}-title`}>
      <CardHeader
        id={`${uid}-title`}
        icon={<ZapIcon className="h-[18px] w-[18px]" />}
        title="Passwordless sign-in"
        description="Sign in with a secure one-time link sent to your email, no password needed."
      />

      <SettingsRow label="Magic link" description="Single-use and time-limited. Open it on the device you want to sign in on.">
        <div className="flex flex-wrap gap-2">
          <button type="button" className={buttonCls.primary} disabled={busy !== null} onClick={send}>
            <MailIcon className="h-4 w-4" />
            {busy === "send" ? "Sending…" : "Email me the link"}
          </button>
          <button type="button" className={buttonCls.secondary} disabled={busy !== null} onClick={register}>
            {busy === "register" ? "Creating…" : "Create link here"}
          </button>
        </div>

        {link && (
          <div className="mt-4 rounded-xl border border-line bg-thead p-4">
            <p className="text-xs font-medium text-fg-muted">Your one-time sign-in link</p>
            <div className="mt-1.5 flex flex-col gap-2 sm:flex-row sm:items-center">
              <code className="min-w-0 flex-1 truncate rounded-lg border border-line bg-surface px-3 py-2 font-mono text-xs text-fg">
                {link}
              </code>
              <div className="flex shrink-0 gap-2">
                <button type="button" onClick={copyLink} className={buttonCls.secondary}>
                  {copied ? <CheckIcon className="h-4 w-4" /> : <CopyIcon className="h-4 w-4" />}
                  {copied ? "Copied" : "Copy"}
                </button>
                <a href={link} target="_blank" rel="noopener noreferrer" className={buttonCls.primary}>
                  Open link
                  <ExternalLinkIcon className="h-4 w-4" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </div>
            </div>
            <p className="mt-2.5 text-xs text-fg-muted">
              Single-use and time-limited{expiration ? ` (expires ${new Date(expiration).toLocaleString()})` : ""}. Open
              it on this device to finish sign-in.
            </p>
          </div>
        )}
      </SettingsRow>

      <SettingsRow label="Registered methods" description="Devices and links set up for passwordless sign-in.">
        {entries.length === 0 ? (
          <div className="rounded-xl border border-dashed border-line">
            <EmptyState icon={<ZapIcon className="h-5 w-5" />} title="No passwordless methods yet" className="!py-7">
              Create a link above and open it on your device to add one.
            </EmptyState>
          </div>
        ) : (
          <ul className="divide-y divide-line rounded-xl border border-line">
            {entries.map((e) => {
              const name = brandText(e.displayName) || e.id || "Passwordless method";
              return (
                <li key={e.id} className="flex items-center gap-3 px-3.5 py-2.5">
                  <IconChip size="sm" tone="accent">
                    <MailIcon className="h-4 w-4" />
                  </IconChip>
                  <span className="min-w-0 flex-1 truncate text-sm font-medium text-fg">{name}</span>
                  <StatusPill tone="ok" className="hidden sm:inline-flex">
                    Active
                  </StatusPill>
                  <RowMenu
                    label={`Actions for ${name}`}
                    items={[
                      {
                        label: "Remove method",
                        icon: <TrashIcon />,
                        danger: true,
                        disabled: busy !== null || !e.id,
                        onSelect: () => e.id && setPendingRemove({ id: e.id, name }),
                      },
                    ]}
                  />
                </li>
              );
            })}
          </ul>
        )}
      </SettingsRow>

      <ConfirmDialog
        open={pendingRemove !== null}
        tone="danger"
        title="Remove passwordless method?"
        description={pendingRemove ? `“${pendingRemove.name}” will no longer be able to sign you in.` : undefined}
        confirmLabel="Remove"
        busyLabel="Removing…"
        busy={busy === "remove"}
        onConfirm={() => pendingRemove && remove(pendingRemove.id)}
        onClose={() => setPendingRemove(null)}
      />
    </Card>
  );
}
