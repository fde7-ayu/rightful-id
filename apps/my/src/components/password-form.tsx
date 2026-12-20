"use client";

import { apiFetch } from "@/lib/client-api";
import { useId, useState } from "react";
import { useToast } from "./feedback";
import { CheckIcon, EyeIcon, EyeOffIcon, KeyIcon } from "./icons";
import { buttonCls, Card, CardHeader, inputCls, SettingsRow } from "./ui";

function strength(password: string): { score: number; label: string; color: string } {
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  if (score <= 1) return { score: 1, label: "Weak", color: "bg-danger" };
  if (score <= 3) return { score: 2, label: "Okay", color: "bg-warn" };
  if (score === 4) return { score: 3, label: "Strong", color: "bg-accent/60" };
  return { score: 4, label: "Very strong", color: "bg-accent" };
}

export function PasswordForm() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const toast = useToast();
  const uid = useId();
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
      const res = await apiFetch("/api/me/password", {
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
      setMessage(null);
      toast("ok", "Password changed successfully.");
      setCurrent("");
      setNext("");
      setConfirm("");
    } catch (err) {
      const text = err instanceof Error && err.message ? err.message : "Could not change your password.";
      setMessage({ kind: "err", text });
      toast("err", text);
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
    <Card id="password" padded={false} labelledBy={`${uid}-title`}>
      <CardHeader
        id={`${uid}-title`}
        icon={<KeyIcon className="h-[18px] w-[18px]" />}
        title="Password"
        description="Choose a strong password you do not use anywhere else. Your current password is checked first."
      />
      <form onSubmit={submit}>
        <SettingsRow label="Current password" htmlFor={`${uid}-current`}>
          <input
            id={`${uid}-current`}
            type={show ? "text" : "password"}
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
            required
            autoComplete="current-password"
            className={`${inputCls} sm:max-w-md`}
          />
        </SettingsRow>

        <SettingsRow
          label="New password"
          htmlFor={`${uid}-next`}
          description="At least 8 characters. A short phrase only you know is often strongest."
        >
          <div className="relative sm:max-w-md">
            <input
              id={`${uid}-next`}
              type={show ? "text" : "password"}
              value={next}
              onChange={(e) => setNext(e.target.value)}
              required
              minLength={8}
              autoComplete="new-password"
              aria-describedby={`${uid}-reqs`}
              className={`${inputCls} pr-11`}
            />
            <button
              type="button"
              onClick={() => setShow((v) => !v)}
              className="absolute right-1.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-md text-fg-muted transition-colors hover:bg-hover hover:text-fg"
              aria-label={show ? "Hide passwords" : "Show passwords"}
              aria-pressed={show}
            >
              {show ? <EyeOffIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
            </button>
          </div>
          {next && (
            <div className="mt-3 flex items-center gap-3 sm:max-w-md">
              <div className="flex h-1.5 flex-1 gap-1" aria-hidden>
                {[1, 2, 3, 4].map((i) => (
                  <span
                    key={i}
                    className={`h-full flex-1 rounded-full transition-colors ${i <= s.score ? s.color : "bg-track"}`}
                  />
                ))}
              </div>
              <span className="w-20 shrink-0 text-right text-xs font-medium text-fg-muted">{s.label}</span>
            </div>
          )}
          <ul id={`${uid}-reqs`} className="mt-3 grid gap-x-4 gap-y-1.5 sm:max-w-md sm:grid-cols-2">
            {requirements.map((r) => {
              const met = next.length > 0 && r.met;
              return (
                <li key={r.label} className="flex items-center gap-2 text-xs">
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                      met ? "bg-accent text-on-accent" : "border border-line-strong text-transparent"
                    }`}
                  >
                    <CheckIcon className="h-2.5 w-2.5" />
                  </span>
                  <span className={met ? "text-fg" : "text-fg-muted"}>
                    {r.label}
                    <span className="sr-only">{met ? " (met)" : " (not met yet)"}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </SettingsRow>

        <SettingsRow label="Confirm new password" htmlFor={`${uid}-confirm`}>
          <input
            id={`${uid}-confirm`}
            type={show ? "text" : "password"}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            required
            minLength={8}
            autoComplete="new-password"
            aria-invalid={mismatch || undefined}
            aria-describedby={mismatch ? `${uid}-mismatch` : undefined}
            className={`${inputCls} sm:max-w-md ${mismatch ? "!border-danger-line focus:!border-danger" : ""}`}
          />
          {mismatch && (
            <p id={`${uid}-mismatch`} className="mt-1.5 text-xs font-medium text-danger-fg">
              Passwords do not match.
            </p>
          )}
          {message?.kind === "err" && (
            <p className="mt-3 text-sm font-medium text-danger-fg" role="alert">
              {message.text}
            </p>
          )}
        </SettingsRow>

        <div className="flex justify-end rounded-b-xl border-t border-line bg-thead px-5 py-3.5 sm:px-6">
          <button type="submit" disabled={saving} className={buttonCls.primary}>
            {saving ? "Changing…" : "Change password"}
          </button>
        </div>
      </form>
    </Card>
  );
}
