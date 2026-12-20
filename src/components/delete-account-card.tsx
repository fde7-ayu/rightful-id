"use client";

import { useState } from "react";
import { AlertTriangleIcon, TrashIcon, XIcon } from "./icons";

/** Danger-zone card: permanently delete the signed-in account. Requires the
 *  user to type DELETE as a confirmation guard. */
export function DeleteAccountCard() {
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function doDelete() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/me/delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirm }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "failed");
      }
      // Account gone — kick the user out to the login page.
      window.location.href = "/login?deleted=1";
    } catch {
      setError("Could not delete the account. Type DELETE exactly, then try again.");
      setBusy(false);
    }
  }

  return (
    <section
      aria-label="Danger zone"
      className="rounded-3xl border border-[#c14b41]/20 bg-gradient-to-br from-[#fdf1f0] to-white p-6 shadow-[0_1px_2px_rgba(22,22,21,0.04)]"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#c14b41]/10 text-[#c14b41]">
            <AlertTriangleIcon className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h3 className="text-base font-bold tracking-tight text-[#0a0a0a]">Delete account</h3>
            <p className="mt-1 max-w-lg text-sm leading-relaxed text-[#161615]/60">
              Permanently removes your account, profile and all associated data.
              This cannot be undone.
            </p>
          </div>
        </div>

        {!open && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#c14b41]/30 bg-white px-4 py-2.5 text-sm font-semibold text-[#c14b41] transition hover:border-[#c14b41]/55 hover:bg-[#c14b41] hover:text-white hover:shadow-[0_4px_14px_rgba(193,75,65,0.35)]"
          >
            <TrashIcon className="h-4 w-4" />
            Delete my account
          </button>
        )}
      </div>

      {open && (
        <div className="mt-6 rounded-2xl border border-[#c14b41]/15 bg-white p-5 shadow-[0_1px_2px_rgba(22,22,21,0.04)]">
          <div className="flex items-center justify-between gap-3">
            <label htmlFor="confirm-delete" className="text-sm font-semibold text-[#0a0a0a]">
              Type <span className="rounded-md bg-[#fdf1f0] px-1.5 py-0.5 font-mono font-bold text-[#c14b41]">DELETE</span>{" "}
              to confirm
            </label>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setConfirm("");
                setError(null);
              }}
              disabled={busy}
              aria-label="Cancel"
              className="shrink-0 rounded-full p-1.5 text-[#161615]/40 transition hover:bg-black/[0.05] hover:text-[#161615] disabled:opacity-50"
            >
              <XIcon className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input
              id="confirm-delete"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="DELETE"
              autoFocus
              className="w-full flex-1 rounded-2xl border border-[#c14b41]/30 bg-white px-4 py-2.5 text-sm font-medium text-[#0a0a0a] placeholder:text-[#161615]/30 transition focus:border-[#c14b41] focus:outline-none focus:ring-4 focus:ring-[#c14b41]/10"
            />
            <div className="flex gap-2">
              <button
                type="button"
                disabled={busy || confirm !== "DELETE"}
                onClick={doDelete}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#c14b41] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_2px_10px_rgba(193,75,65,0.35)] transition hover:bg-[#a83e35] active:translate-y-px disabled:opacity-50 sm:flex-none"
              >
                <TrashIcon className="h-4 w-4" />
                {busy ? "Deleting…" : "Permanently delete"}
              </button>
            </div>
          </div>
          {error && (
            <p className="mt-2.5 text-sm font-medium text-[#c14b41]" role="alert">
              {error}
            </p>
          )}
        </div>
      )}
    </section>
  );
}