"use client";

import { useCallback, useEffect, useState } from "react";
import type { PasskeyInfo } from "@/lib/zitadel";

type Toast = { kind: "ok" | "err"; text: string } | null;

interface TotpState {
  secret: string;
  uri: string;
}

/** Multi-factor authentication card: TOTP, one-time-code (email/SMS),
 *  recovery codes and registered passkeys. */
export function MfaSection() {
  const [passkeys, setPasskeys] = useState<PasskeyInfo[]>([]);
  const [toast, setToast] = useState<Toast>(null);
  const [busy, setBusy] = useState<string | null>(null);

  // TOTP registration
  const [totp, setTotp] = useState<TotpState | null>(null);
  const [totpCode, setTotpCode] = useState("");
  const [totpRegistered, setTotpRegistered] = useState(false);

  // recovery codes
  const [codes, setCodes] = useState<string[] | null>(null);

  const loadPasskeys = useCallback(async () => {
    try {
      const res = await fetch("/api/me/mfa");
      if (res.ok) {
        const data = await res.json();
        setPasskeys(data.passkeys ?? []);
      }
    } catch {
      // ignore — non-critical
    }
  }, []);

  // Best-effort: infer whether a TOTP is already registered from the account
  // activity feed (the user object itself does not expose MFA state).
  const loadTotpState = useCallback(async () => {
    try {
      const res = await fetch("/api/me/changes?limit=100");
      if (!res.ok) return;
      const data = await res.json();
      const hasTotp = (data.changes ?? []).some(
        (c: { eventType?: { key?: string } }) => (c.eventType?.key ?? "").includes("totp"),
      );
      setTotpRegistered(hasTotp);
    } catch {
      // ignore — non-critical
    }
  }, []);

  useEffect(() => {
    loadPasskeys();
    loadTotpState();
  }, [loadPasskeys, loadTotpState]);

  async function act(key: string, body: unknown) {
    setBusy(key);
    setToast(null);
    try {
      const res = await fetch("/api/me/mfa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? "failed");
      return await res.json().catch(() => ({}));
    } finally {
      setBusy(null);
    }
  }

  async function startTotp() {
    try {
      const data = await act("totp-start", { action: "register-totp" });
      setTotp({ secret: data.secret ?? "", uri: data.uri ?? "" });
      setTotpCode("");
    } catch {
      setToast({ kind: "err", text: "Could not start TOTP setup." });
    }
  }

  async function confirmTotp() {
    try {
      await act("totp-verify", { action: "verify-totp", code: totpCode });
      setTotp(null);
      setTotpCode("");
      setTotpRegistered(true);
      setToast({ kind: "ok", text: "Authenticator app linked." });
    } catch {
      setToast({ kind: "err", text: "Invalid code. Try again." });
    }
  }

  async function removeTotp() {
    try {
      await act("totp-remove", { action: "remove-totp" });
      setTotp(null);
      setTotpRegistered(false);
      setToast({ kind: "ok", text: "Authenticator app removed." });
    } catch {
      setToast({ kind: "err", text: "Could not remove authenticator." });
    }
  }

  async function addOtp(kind: "email" | "sms") {
    try {
      await act(`otp-${kind}`, { action: kind === "email" ? "add-otp-email" : "add-otp-sms" });
      setToast({ kind: "ok", text: `One-time codes enabled for ${kind}.` });
    } catch {
      setToast({ kind: "err", text: `Could not enable ${kind} codes.` });
    }
  }

  async function removeOtp(kind: "email" | "sms") {
    try {
      await act(`otp-${kind}-remove`, { action: kind === "email" ? "remove-otp-email" : "remove-otp-sms" });
      setToast({ kind: "ok", text: `${kind} codes disabled.` });
    } catch {
      setToast({ kind: "err", text: `Could not disable ${kind} codes.` });
    }
  }

  async function genCodes() {
    try {
      const data = await act("codes", { action: "generate-recovery-codes" });
      setCodes(data.recoveryCodes ?? []);
    } catch {
      setToast({ kind: "err", text: "Could not generate recovery codes." });
    }
  }

  async function removeCodes() {
    try {
      await act("codes-remove", { action: "remove-recovery-codes" });
      setCodes(null);
      setToast({ kind: "ok", text: "Recovery codes removed." });
    } catch {
      setToast({ kind: "err", text: "Could not remove recovery codes." });
    }
  }

  async function removePasskey(id: string) {
    try {
      await act(`pk-${id}`, { action: "remove-passkey", passkeyId: id });
      setPasskeys((p) => p.filter((k) => k.id !== id));
      setToast({ kind: "ok", text: "Passkey removed." });
    } catch {
      setToast({ kind: "err", text: "Could not remove passkey." });
    }
  }

  const ghostCls =
    "rounded-xl border-2 border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-pink-300 hover:text-pink-600 disabled:opacity-50";
  const btnCls =
    "rounded-xl bg-gradient-to-r from-pink-500 to-fuchsia-500 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-pink-500/25 transition hover:opacity-90 disabled:opacity-50";

  return (
    <div className="rounded-2xl border border-slate-200 p-6">
      <h3 className="text-base font-bold text-slate-900">Multi-factor authentication</h3>
      <p className="mt-1 text-sm text-slate-500">
        Add an extra layer of protection beyond your password.
      </p>

      {toast && (
        <p
          className={
            toast.kind === "ok"
              ? "mt-4 rounded-xl bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-700"
              : "mt-4 rounded-xl bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-700"
          }
          role="status"
        >
          {toast.text}
        </p>
      )}

      {/* -------- TOTP -------- */}
      <div className="mt-6 border-t border-slate-100 pt-5">
        <p className="text-sm font-semibold text-slate-700">Authenticator app (TOTP)</p>
        <p className="mt-0.5 text-xs text-slate-500">Use Google Authenticator, Authy or similar.</p>

        {!totp && (
          <button type="button" className={`${ghostCls} mt-3`} disabled={busy === "totp-start"} onClick={startTotp}>
            {busy === "totp-start" ? "Starting…" : "Set up authenticator"}
          </button>
        )}

        {totp && (
          <div className="mt-3 rounded-xl bg-slate-50 p-4">
            <p className="text-xs text-slate-500">1. Add this secret to your authenticator app:</p>
            <p className="mt-1 break-all font-mono text-sm font-semibold text-slate-800">{totp.secret}</p>
            <p className="mt-3 text-xs text-slate-500">2. Enter the 6-digit code it shows:</p>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row">
              <input
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value)}
                placeholder="123456"
                inputMode="numeric"
                maxLength={6}
                className="w-full rounded-xl border-2 border-slate-200 px-4 py-2.5 text-sm font-medium tracking-widest text-slate-900 focus:border-pink-500 focus:outline-none focus:ring-4 focus:ring-pink-500/10"
              />
              <div className="flex gap-2">
                <button type="button" className={btnCls} disabled={busy === "totp-verify" || totpCode.length < 6} onClick={confirmTotp}>
                  Verify
                </button>
                <button type="button" className={ghostCls} disabled={busy !== null} onClick={() => setTotp(null)}>
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {totpRegistered && (
          <button type="button" className={`${ghostCls} mt-3 text-rose-600 hover:border-rose-300 hover:text-rose-600`} disabled={busy === "totp-remove"} onClick={removeTotp}>
            Remove authenticator
          </button>
        )}
      </div>

      {/* -------- OTP email / SMS -------- */}
      <div className="mt-6 border-t border-slate-100 pt-5">
        <p className="text-sm font-semibold text-slate-700">One-time codes</p>
        <p className="mt-0.5 text-xs text-slate-500">Receive a login code by email or SMS.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className={ghostCls} disabled={busy === "otp-email"} onClick={() => addOtp("email")}>
            Enable email codes
          </button>
          <button type="button" className={ghostCls} disabled={busy === "otp-email-remove"} onClick={() => removeOtp("email")}>
            Disable email codes
          </button>
          <button type="button" className={ghostCls} disabled={busy === "otp-sms"} onClick={() => addOtp("sms")}>
            Enable SMS codes
          </button>
          <button type="button" className={ghostCls} disabled={busy === "otp-sms-remove"} onClick={() => removeOtp("sms")}>
            Disable SMS codes
          </button>
        </div>
      </div>

      {/* -------- recovery codes -------- */}
      <div className="mt-6 border-t border-slate-100 pt-5">
        <p className="text-sm font-semibold text-slate-700">Recovery codes</p>
        <p className="mt-0.5 text-xs text-slate-500">Single-use backup codes if you lose your second factor.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className={ghostCls} disabled={busy === "codes"} onClick={genCodes}>
            Generate codes
          </button>
          <button type="button" className={ghostCls} disabled={busy === "codes-remove"} onClick={removeCodes}>
            Remove codes
          </button>
        </div>
        {codes && codes.length > 0 && (
          <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-4 sm:grid-cols-3">
            {codes.map((c, i) => (
              <span key={i} className="font-mono text-xs font-semibold text-slate-700">
                {c}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* -------- passkeys -------- */}
      <div className="mt-6 border-t border-slate-100 pt-5">
        <p className="text-sm font-semibold text-slate-700">Passkeys / security keys</p>
        <p className="mt-0.5 text-xs text-slate-500">
          Passkeys are added during login. Registered passkeys are listed here.
        </p>
        {passkeys.length === 0 ? (
          <p className="mt-3 text-xs text-slate-400">No passkeys registered yet.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {passkeys.map((k) => (
              <li key={k.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-4 py-2.5">
                <span className="truncate text-sm font-medium text-slate-700">{k.name || k.id || "Passkey"}</span>
                <button
                  type="button"
                  className="text-xs font-semibold text-rose-500 underline-offset-2 hover:underline disabled:opacity-50"
                  disabled={busy === `pk-${k.id}`}
                  onClick={() => k.id && removePasskey(k.id)}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}