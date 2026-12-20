"use client";

import { useState } from "react";
import { apiFetch } from "@/lib/client-api";
import { AlertTriangleIcon, TrashIcon, XIcon } from "./icons";
import { buttonCls } from "./ui";

/** Danger-zone card: permanently delete the signed-in account. Requires the
 *  user to type DELETE and to have signed in within the last few minutes
 *  (otherwise they are sent through sign-in again first). */
export function DeleteAccountCard() {
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function doDelete() {
    setBusy(true);
    setError(null);
    try {
      const res = await apiFetch("/api/me/delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirm }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? "failed");
      }
      // Account gone — the session was cleared server-side.
      window.location.href = "/login?deleted=1";
    } catch (err) {
      const code = (err as Error).message;
      setError(
        code === "confirmation_required"
          ? "Type DELETE exactly, then try again."
          : code === "reauth_required"
            ? "Please confirm it is you by signing in again, then delete the account."
            : "Could not delete the account right now. Please try again later.",
      );
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="danger-zone-title" className="rounded-xl border border-danger-line bg-surface p-5 shadow-low sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-danger-muted text-danger-fg">
            <AlertTriangleIcon className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h2 id="danger-zone-title" className="text-base font-semibold tracking-tight text-fg">
              Delete account
            </h2>
            <p className="mt-0.5 max-w-lg text-sm leading-relaxed text-fg-muted">
              Permanently removes your account, profile and all associated data. This cannot be undone.
            </p>
          </div>
        </div>

        {!open && (
          <button type="button" onClick={() => setOpen(true)} className={`${buttonCls.danger} shrink-0`}>
            <TrashIcon className="h-4 w-4" />
            Delete my account
          </button>
        )}
      </div>

      {open && (
        <div className="mt-5 rounded-lg border border-danger-line bg-danger-muted p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <label htmlFor="confirm-delete" className="text-sm font-semibold text-fg">
              Type <span className="rounded bg-surface px-1.5 py-0.5 font-mono text-danger-fg">DELETE</span> to confirm
            </label>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setConfirm("");
                setError(null);
              }}
              disabled={busy}
              aria-label="Cancel account deletion"
              className="shrink-0 rounded-lg p-1.5 text-fg-muted transition hover:bg-hover hover:text-fg disabled:opacity-50"
            >
              <XIcon className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-1 text-xs text-fg-muted">
            For your security you may be asked to sign in again first.
          </p>

          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input
              id="confirm-delete"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="DELETE"
              autoComplete="off"
              autoFocus
              aria-describedby={error ? "delete-error" : undefined}
              className="w-full flex-1 rounded-lg border border-danger-line bg-surface px-3.5 py-2.5 text-sm font-medium text-fg transition placeholder:text-fg-subtle focus:border-danger focus:outline-none"
            />
            <button
              type="button"
              disabled={busy || confirm !== "DELETE"}
              onClick={doDelete}
              className={buttonCls.dangerSolid}
            >
              <TrashIcon className="h-4 w-4" />
              {busy ? "Deleting…" : "Permanently delete"}
            </button>
          </div>
          {error && (
            <p id="delete-error" className="mt-2.5 text-sm font-medium text-danger-fg" role="alert">
              {error}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
