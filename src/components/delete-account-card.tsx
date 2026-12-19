"use client";

import { useState } from "react";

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
    <div className="rounded-2xl border border-rose-200 bg-rose-50/40 p-6">
      <h3 className="text-base font-bold text-rose-700">Delete account</h3>
      <p className="mt-1 text-sm text-rose-600/80">
        Permanently removes your account, profile and all associated data. This cannot be undone.
      </p>

      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="mt-4 rounded-xl border-2 border-rose-300 px-4 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-100"
        >
          Delete my account
        </button>
      )}

      {open && (
        <div className="mt-4">
          <label htmlFor="confirm-delete" className="mb-1.5 block text-sm font-semibold text-rose-700">
            Type <span className="font-mono">DELETE</span> to confirm
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              id="confirm-delete"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="DELETE"
              className="w-full rounded-xl border-2 border-rose-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-900 focus:border-rose-500 focus:outline-none focus:ring-4 focus:ring-rose-500/10"
            />
            <div className="flex gap-2">
              <button
                type="button"
                disabled={busy || confirm !== "DELETE"}
                onClick={doDelete}
                className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-rose-500/25 transition hover:bg-rose-700 disabled:opacity-50"
              >
                {busy ? "Deleting…" : "Permanently delete"}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => { setOpen(false); setConfirm(""); setError(null); }}
                className="rounded-xl border-2 border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-slate-300 disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          </div>
          {error && <p className="mt-2 text-sm font-medium text-rose-600">{error}</p>}
        </div>
      )}
    </div>
  );
}