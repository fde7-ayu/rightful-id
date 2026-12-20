"use client";

import { apiFetch } from "@/lib/client-api";
import { useCallback, useEffect, useState } from "react";
import type { IdpLink } from "@/lib/zitadel-types";
import { ConfirmDialog, RowMenu, useToast } from "./feedback";
import { InfoIcon, LinkIcon, RefreshIcon, TrashIcon } from "./icons";
import { ProviderGlyph, providerDisplayName } from "./provider-icons";
import { brandText, buttonCls, Card, CardHeader, EmptyState, Notice, StatusPill, tableCls } from "./ui";

/** Social connections: external identity providers linked to the account
 *  (Google, Apple, GitHub, …) with brand icons, friendly names and unlink. */
export function ConnectionsSection() {
  const [links, setLinks] = useState<IdpLink[]>([]);
  const [loading, setLoading] = useState(true);
  const notify = useToast();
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
    // The API calls the linked user id `userId` on link objects; fall back
    // through both names so unlink always carries it.
    const linkedUserId = l.linkedUserId ?? l.userId;
    const key = `${l.idpId}:${linkedUserId}`;
    setBusy(key);
    try {
      const res = await apiFetch("/api/me/idps", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idpId: l.idpId, linkedUserId }),
      });
      if (!res.ok) throw new Error("failed");
      setLinks((prev) => prev.filter((x) => x !== l));
      notify("ok", `${brandText(providerDisplayName(l))} unlinked.`);
      setConfirming(null);
    } catch {
      notify("err", "Could not unlink the provider.");
    } finally {
      setBusy(null);
    }
  }

  const pending = confirming ? links.find((l) => `${l.idpId}:${l.linkedUserId ?? l.userId}` === confirming) : undefined;

  return (
    <Card padded={false} labelledBy="connections-title">
      <CardHeader
        id="connections-title"
        title={
          <span className="inline-flex items-center gap-2">
            Connected providers
            {!loading && links.length > 0 && (
              <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-fg-muted">{links.length}</span>
            )}
          </span>
        }
        description="External sign-in accounts linked to your Rightful ID. Link more from the sign-in page."
        action={
          <button type="button" onClick={load} disabled={loading} className={buttonCls.secondary}>
            <RefreshIcon className="h-4 w-4" />
            Refresh
          </button>
        }
      />

      {loading ? (
        <div className="p-5 sm:p-6">
          <div className="space-y-2" role="status" aria-label="Loading connections">
            {[0, 1, 2].map((i) => (
              <div key={i} className="skeleton h-12" style={{ animationDelay: `${i * 90}ms` }} />
            ))}
          </div>
        </div>
      ) : loadError ? (
        <div className="p-5 sm:p-6">
          <Notice tone="error" title="Could not load your connections">
            <button type="button" onClick={load} className="font-semibold underline underline-offset-2">
              Try again
            </button>
          </Notice>
        </div>
      ) : links.length === 0 ? (
        <EmptyState icon={<LinkIcon className="h-5 w-5" />} title="No connected providers yet" className="!py-14">
          Link Google, Apple, GitHub and more while signing in, so you can get into your account in one tap.
        </EmptyState>
      ) : (
        <table className={tableCls.table}>
          <thead>
            <tr>
              <th scope="col" className={tableCls.th}>
                Provider
              </th>
              <th scope="col" className={`${tableCls.th} hidden md:table-cell`}>
                Linked account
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
            {links.map((l, i) => {
              const key = `${l.idpId}:${l.linkedUserId ?? l.userId}`;
              const name = brandText(providerDisplayName(l));
              const account = brandText(l.displayName || l.userName || l.externalId) || "Linked account";
              return (
                <tr key={i} className={tableCls.row}>
                  <td className={tableCls.td}>
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-fg">
                        <ProviderGlyph
                          brand={l.idpBrand}
                          type={l.idpType}
                          idpName={l.idpName}
                          idpDisplayName={l.idpDisplayName}
                          className="h-[18px] w-[18px]"
                        />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-fg">{name}</p>
                        <p className="truncate text-xs text-fg-muted md:hidden">{account}</p>
                      </div>
                    </div>
                  </td>
                  <td className={`${tableCls.td} hidden max-w-[280px] truncate text-fg-muted md:table-cell`}>{account}</td>
                  <td className={`${tableCls.td} hidden sm:table-cell`}>
                    <StatusPill tone="ok">Connected</StatusPill>
                  </td>
                  <td className={`${tableCls.td} text-right`}>
                    <RowMenu
                      label={`Actions for ${name}`}
                      items={[
                        {
                          label: "Unlink provider",
                          icon: <TrashIcon />,
                          danger: true,
                          disabled: busy === key,
                          onSelect: () => setConfirming(key),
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

      {!loading && !loadError && (
        <div className="flex items-start gap-2 rounded-b-xl border-t border-line bg-thead px-5 py-3 text-xs leading-5 text-fg-muted sm:px-6">
          <InfoIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <p>
            Unlinking only stops that provider from signing you in here. Your account with the provider itself is not
            changed.
          </p>
        </div>
      )}

      <ConfirmDialog
        open={pending !== undefined}
        tone="danger"
        title={`Unlink ${pending ? brandText(providerDisplayName(pending)) : "provider"}?`}
        description="You will no longer be able to sign in with this account. Make sure you still have another way to sign in, such as your password or a passkey."
        confirmLabel="Unlink"
        busyLabel="Unlinking…"
        busy={pending !== undefined && busy === confirming}
        onConfirm={() => pending && unlink(pending)}
        onClose={() => setConfirming(null)}
      />
    </Card>
  );
}
