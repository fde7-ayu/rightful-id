"use client";

import { useState } from "react";
import { EyeIcon, EyeOffIcon } from "./icons";

function strength(password: string): { score: number; label: string; color: string } {
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  if (score <= 1) return { score: 1, label: "Weak", color: "bg-rose-500" };
  if (score <= 3) return { score: 2, label: "Okay", color: "bg-amber-500" };
  if (score === 4) return { score: 3, label: "Strong", color: "bg-lime-500" };
  return { score: 4, label: "Very strong", color: "bg-emerald-500" };
}

export function PasswordForm() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const s = strength(next);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (next !== confirm) {
      setMessage({ kind: "err", text: "New passwords do not match." });
      return;
    }
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/me/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: current, newPassword: next }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        const map: Record<string, string> = {
          wrong_current_password: "Your current password is incorrect.",
          password_policy: "New password does not meet the password policy.",
          password_too_short: "Password must be at least 8 characters.",
          same_password: "New password must be different from the current one.",
        };
        throw new Error(map[body.error] ?? "Could not change your password.");
      }
      setMessage({ kind: "ok", text: "Password changed successfully." });
      setCurrent("");
      setNext("");
      setConfirm("");
    } catch (err) {
      setMessage({ kind: "err", text: err instanceof Error && err.message ? err.message : "Could not change your password." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-lg">
      <h2 className="text-lg font-bold text-slate-900">Change password</h2>
      <p className="mt-1 text-sm text-slate-500">
        Choose a strong password you do not use anywhere else. Your current
        password is verified before the change is applied.
      </p>

      <form onSubmit={submit} className="mt-6 space-y-5">
        <div className="relative">
          <span className="pointer-events-none absolute left-4 top-2 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            Current password
          </span>
          <input
            type={show ? "text" : "password"}
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
            required
            autoComplete="current-password"
            className="w-full rounded-xl border-2 border-slate-200 px-4 pb-2.5 pt-6 pr-12 text-sm font-medium text-slate-900 transition focus:border-pink-500 focus:outline-none focus:ring-4 focus:ring-pink-500/10"
          />
        </div>

        <div>
          <div className="relative">
            <span className="pointer-events-none absolute left-4 top-2 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
              New password
            </span>
            <input
              type={show ? "text" : "password"}
              value={next}
              onChange={(e) => setNext(e.target.value)}
              required
              minLength={8}
              autoComplete="new-password"
              className="w-full rounded-xl border-2 border-slate-200 px-4 pb-2.5 pt-6 pr-12 text-sm font-medium text-slate-900 transition focus:border-pink-500 focus:outline-none focus:ring-4 focus:ring-pink-500/10"
            />
            <button
              type="button"
              onClick={() => setShow((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-600"
              aria-label={show ? "Hide passwords" : "Show passwords"}
            >
              {show ? <EyeOffIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
            </button>
          </div>
          {next && (
            <div className="mt-2 flex items-center gap-2">
              <div className="flex h-1.5 flex-1 gap-1">
                {[1, 2, 3, 4].map((i) => (
                  <span
                    key={i}
                    className={`h-full flex-1 rounded-full ${i <= s.score ? s.color : "bg-slate-200"}`}
                  />
                ))}
              </div>
              <span className="text-xs font-medium text-slate-500">{s.label}</span>
            </div>
          )}
        </div>

        <div className="relative">
          <span className="pointer-events-none absolute left-4 top-2 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            Confirm new password
          </span>
          <input
            type={show ? "text" : "password"}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            required
            minLength={8}
            autoComplete="new-password"
            className="w-full rounded-xl border-2 border-slate-200 px-4 pb-2.5 pt-6 text-sm font-medium text-slate-900 transition focus:border-pink-500 focus:outline-none focus:ring-4 focus:ring-pink-500/10"
          />
        </div>

        {message && (
          <p
            className={
              message.kind === "ok"
                ? "rounded-xl bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-700"
                : "rounded-xl bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-700"
            }
            role="status"
          >
            {message.text}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-gradient-to-r from-pink-500 to-fuchsia-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-pink-500/30 transition hover:opacity-90 disabled:opacity-50"
        >
          {saving ? "Changing…" : "Change password"}
        </button>
      </form>
    </div>
  );
}