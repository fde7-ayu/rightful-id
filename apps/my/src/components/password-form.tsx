"use client";

import { useState } from "react";
import { CheckIcon, EyeIcon, EyeOffIcon, KeyIcon, ShieldCheckIcon, XIcon } from "./icons";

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

const fieldCls =
  "w-full rounded-2xl border border-black/10 bg-white px-4 pb-2.5 pt-6 text-sm font-medium text-[#0a0a0a] transition hover:border-black/20 focus:border-[#13694b] focus:outline-none focus:ring-4 focus:ring-[#13694b]/10";
const floatLabelCls =
  "pointer-events-none absolute left-4 top-2 text-[10px] font-semibold uppercase tracking-wide text-[#161615]/45";

export function PasswordForm() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const s = strength(next);

  const mismatch = confirm.length > 0 && confirm !== next;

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

  /* Live requirement checklist — derived from the draft, cosmetic only. */
  const requirements: { label: string; met: boolean }[] = [
    { label: "At least 8 characters", met: next.length >= 8 },
    { label: "Upper & lowercase letters", met: /[A-Z]/.test(next) && /[a-z]/.test(next) },
    { label: "At least one number", met: /\d/.test(next) },
    { label: "A special character", met: /[^A-Za-z0-9]/.test(next) },
  ];

  return (
    <section aria-label="Change password" className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px] xl:gap-8">
      <div className="min-w-0">
        <h2 className="text-lg font-bold tracking-tight text-[#0a0a0a] md:text-xl">Change password</h2>
        <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-[#161615]/55">
          Choose a strong password you do not use anywhere else. Your current
          password is verified before the change is applied.
        </p>

        <form onSubmit={submit} className="mt-6 max-w-2xl space-y-5">
          <div className="relative">
            <span className={floatLabelCls}>Current password</span>
            <input
              type={show ? "text" : "password"}
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
              required
              autoComplete="current-password"
              className={`${fieldCls} pr-12`}
            />
          </div>

          <div>
            <div className="relative">
              <span className={floatLabelCls}>New password</span>
              <input
                type={show ? "text" : "password"}
                value={next}
                onChange={(e) => setNext(e.target.value)}
                required
                minLength={8}
                autoComplete="new-password"
                className={`${fieldCls} pr-12`}
              />
              <button
                type="button"
                onClick={() => setShow((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#161615]/40 transition hover:bg-black/[0.04] hover:text-[#161615]"
                aria-label={show ? "Hide passwords" : "Show passwords"}
              >
                {show ? <EyeOffIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
              </button>
            </div>
            {next && (
              <div className="mt-2.5 flex items-center gap-3">
                <div className="flex h-1.5 flex-1 gap-1" aria-hidden>
                  {[1, 2, 3, 4].map((i) => (
                    <span
                      key={i}
                      className={`h-full flex-1 rounded-full transition-colors ${i <= s.score ? s.color : "bg-black/[0.08]"}`}
                    />
                  ))}
                </div>
                <span className="shrink-0 text-xs font-semibold text-[#161615]/60">{s.label}</span>
              </div>
            )}
          </div>

          <div className="relative">
            <span className={floatLabelCls}>Confirm new password</span>
            <input
              type={show ? "text" : "password"}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
              minLength={8}
              autoComplete="new-password"
              className={`${fieldCls} ${mismatch ? "border-[#c14b41]/50 focus:border-[#c14b41] focus:ring-[#c14b41]/10" : ""}`}
            />
            {mismatch && (
              <p className="mt-1.5 text-xs font-medium text-[#c14b41]">Passwords do not match.</p>
            )}
          </div>

          {message && (
            <p
              className={
                message.kind === "ok"
                  ? "rounded-2xl bg-[#e9f6ef] px-4 py-2.5 text-sm font-medium text-[#157f4d]"
                  : "rounded-2xl bg-[#fdf1f0] px-4 py-2.5 text-sm font-medium text-[#c14b41]"
              }
              role="status"
            >
              {message.text}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-[#13694b] px-6 py-3 text-sm font-semibold text-white shadow-[0_2px_10px_rgba(19,105,75,0.3)] transition hover:bg-[#0f5a40] hover:shadow-[0_4px_16px_rgba(19,105,75,0.35)] active:translate-y-px disabled:opacity-50"
          >
            <KeyIcon className="h-4 w-4" />
            {saving ? "Changing…" : "Change password"}
          </button>
        </form>
      </div>

      {/* right: password guidance panel */}
      <aside className="min-w-0 lg:self-start">
        <div className="rounded-3xl border border-black/[0.06] bg-[#f6f6f4] p-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#13694b] shadow-[0_1px_2px_rgba(22,22,21,0.06)]">
              <ShieldCheckIcon className="h-[18px] w-[18px]" />
            </span>
            <h3 className="text-sm font-bold text-[#0a0a0a]">Good passwords</h3>
          </div>
          <ul className="mt-4 space-y-2.5">
            {requirements.map((r) => (
              <li key={r.label} className="flex items-center gap-2.5 text-xs">
                {next ? (
                  r.met ? (
                    <span className="flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-[#e9f6ef] text-[#157f4d]" style={{ height: "1.125rem", width: "1.125rem" }}>
                      <CheckIcon className="h-3 w-3" />
                    </span>
                  ) : (
                    <span className="flex shrink-0 items-center justify-center rounded-full bg-black/[0.06] text-[#161615]/40" style={{ height: "1.125rem", width: "1.125rem" }}>
                      <XIcon className="h-3 w-3" />
                    </span>
                  )
                ) : (
                  <span className="shrink-0 rounded-full border border-black/[0.12] bg-white" style={{ height: "1.125rem", width: "1.125rem" }} />
                )}
                <span className={next && r.met ? "font-medium text-[#0a0a0a]" : "text-[#161615]/55"}>{r.label}</span>
              </li>
            ))}
          </ul>
          <p className="mt-5 border-t border-black/[0.07] pt-4 text-xs leading-relaxed text-[#161615]/50">
            Tip: a short phrase only you know (for example{" "}
            <span className="font-medium text-[#161615]/70">"green-horse-staples-42"</span>) is
            often stronger than a short complex word.
          </p>
        </div>
      </aside>
    </section>
  );
}