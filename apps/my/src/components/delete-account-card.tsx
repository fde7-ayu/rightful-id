"use client";

import { useState } from "react";
import { apiFetch } from "@/lib/client-api";
import { ConfirmDialog } from "./feedback";
import { AlertTriangleIcon, TrashIcon } from "./icons";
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

  function close() {
    if (busy) return;
    setOpen(false);
    setConfirm("");
    setError(null);
  }

  return (
    <section
      aria-labelledby="danger-zone-title"
      className="overflow-hidden rounded-xl border border-danger-line bg-surface"
    >
      <div className="flex flex-wrap items-start gap-3 border-b border-danger-line bg-danger-muted px-5 py-3 sm:px-6">
        <AlertTriangleIcon className="mt-0.5 h-4 w-4 shrink-0 text-danger-fg" />
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-danger-fg">Danger zone</p>
      </div>
      <div className="flex flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="min-w-0">
          <h2 id="danger-zone-title" className="text-[15px] font-semibold tracking-tight text-fg">
            Delete account
          </h2>
          <p className="mt-1 max-w-lg text-[13px] leading-5 text-fg-muted">
            Permanently removes your account, profile and all associated data, and signs you out of every app. This
            cannot be undone.
          </p>
        </div>
        <button type="button" onClick={() => setOpen(true)} className={buttonCls.dangerSolid}>
          <TrashIcon className="h-4 w-4" />
          Delete my account
        </button>
      </div>

      <ConfirmDialog
        open={open}
        tone="danger"
        title="Delete your account permanently?"
        description="Your profile, sign-in methods, connections and access to every app will be removed. You cannot undo this."
        confirmLabel="Permanently delete"
        busyLabel="Deleting…"
        busy={busy}
        confirmDisabled={confirm !== "DELETE"}
        onConfirm={doDelete}
        onClose={close}
      >
        <label htmlFor="confirm-delete" className="block text-sm font-medium text-fg">
          Type <span className="rounded bg-danger-muted px-1.5 py-0.5 font-mono text-danger-fg">DELETE</span> to
          confirm
        </label>
        <input
          id="confirm-delete"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && confirm === "DELETE" && !busy) doDelete();
          }}
          placeholder="DELETE"
          autoComplete="off"
          spellCheck={false}
          autoFocus
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "delete-error" : "delete-hint"}
          className="mt-2 h-10 w-full rounded-lg border border-danger-line bg-surface px-3 font-mono text-sm text-fg transition-colors placeholder:text-fg-subtle focus:border-danger focus:outline-none"
        />
        <p id="delete-hint" className="mt-2 text-xs text-fg-muted">
          For your security you may be asked to sign in again first.
        </p>
        {error && (
          <p id="delete-error" className="mt-2 text-sm font-medium text-danger-fg" role="alert">
            {error}
          </p>
        )}
      </ConfirmDialog>
    </section>
  );
}
