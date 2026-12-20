"use client";

import { useCallback, useEffect, useState } from "react";
import type { PasskeyInfo } from "@/lib/zitadel";
import { CopyIcon, QrCodeIcon } from "./icons";

type Toast = { kind: "ok" | "err"; text: string } | null;

interface TotpState {
  secret: string;
  uri: string;
  email?: string;
}

/** Issuer shown in the user's authenticator app ("Rightful ID: you@x.com"). */
const TOTP_ISSUER = "Rightful ID";

/** Multi-factor authentication card: TOTP (with QR), one-time-code
 *  (email/SMS), recovery codes and registered passkeys. */
export function MfaSection() {
  const [passkeys, setPasskeys] = useState<PasskeyInfo[]>([]);
  const [toast, setToast] = useState<Toast>(null);
  const [busy, setBusy] = useState<string | null>(null);

  // TOTP registration
  const [totp, setTotp] = useState<TotpState | null>(null);
  const [totpCode, setTotpCode] = useState("");
  const [totpRegistered, setTotpRegistered] = useState(false);
  const [qr, setQr] = useState<string | null>(null);

  // recovery codes
  const [codes, setCodes] = useState<string[] | null>(null);
  const [copied, setCopied] = useState(false);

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

  // Render the authenticator QR whenever a new TOTP secret arrives. The qrcode
  // package ships a browser build (lib/browser.js) so toDataURL is safe here.
  useEffect(() => {
    let cancelled = false;
    if (!totp) {
      setQr(null);
      return;
    }
    (async () => {
      try {
        const QRCode = (await import("qrcode")).default;
        // Always render with the Rightful ID issuer (never the Zitadel default);
        // the secret is identical, so verification is unaffected.
        const url = buildOtpauth(totp.secret, totp.email) || totp.uri;
        const dataUrl = await QRCode.toDataURL(url, { margin: 1, width: 220, color: { dark: "#161615", light: "#ffffff" } });
        if (!cancelled) setQr(dataUrl);
      } catch {
        if (!cancelled) setQr(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [totp]);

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
      setTotp({ secret: data.secret ?? "", uri: data.uri ?? "", email: data.email ?? "" });
      setTotpCode("");
      setCopied(false);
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
    } catch (err) {
      const reason = (err as Error)?.message;
      setToast({
        kind: "err",
        text:
          reason === "invalid_code"
            ? "Invalid code. Codes rotate every 30s — make sure your phone's clock is set automatically, or scan the QR again above."
            : "Could not verify the code. Try again.",
      });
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

  function copySecret() {
    if (!totp?.secret) return;
    navigator.clipboard?.writeText(totp.secret).then(
      () => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      },
      () => {},
    );
  }

  const ghostCls =
    "rounded-xl border border-black/[0.08] bg-white px-4 py-2 text-sm font-semibold text-[#161615]/70 transition hover:bg-[#f6f6f4] hover:text-[#161615] disabled:opacity-50";
  const btnCls =
    "rounded-xl bg-[#13694b] px-4 py-2 text-sm font-semibold text-white shadow-[0_2px_8px_rgba(19,105,75,0.25)] transition hover:bg-[#0f5a40] disabled:opacity-50";

  return (
    <section className="rounded-3xl border border-black/[0.08] bg-white p-6 shadow-[0_1px_2px_rgba(22,22,21,0.05),0_12px_32px_-16px_rgba(22,22,21,0.14)] md:p-8">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0a0a0a] to-[#13694b] text-white">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
          </svg>
        </span>
        <div>
          <h2 className="text-lg font-bold tracking-tight text-[#161615]">Multi-factor authentication</h2>
          <p className="mt-0.5 text-sm text-[#161615]/50">Add an extra layer of protection beyond your password.</p>
        </div>
      </div>

      {toast && (
        <p
          className={
            toast.kind === "ok"
              ? "mt-5 rounded-2xl bg-[#e7f3ee] px-4 py-2.5 text-sm font-medium text-[#13694b]"
              : "mt-5 rounded-2xl bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-700"
          }
          role="status"
        >
          {toast.text}
        </p>
      )}

      {/* -------- TOTP -------- */}
      <div className="mt-7 border-t border-black/[0.06] pt-6">
        <p className="text-sm font-bold text-[#161615]">Authenticator app (TOTP)</p>
        <p className="mt-0.5 text-xs text-[#161615]/50">Use Google Authenticator, Authy or similar — scan the QR code.</p>

        {!totp && (
          <button type="button" className={`${ghostCls} mt-4`} disabled={busy === "totp-start"} onClick={startTotp}>
            {busy === "totp-start" ? "Starting…" : "Set up authenticator"}
          </button>
        )}

        {totp && (
          <div className="mt-4 grid gap-5 rounded-2xl bg-[#f6f6f4] p-5 md:grid-cols-[auto_1fr]">
            {/* QR */}
            <div className="flex flex-col items-center gap-2">
              <div className="flex h-[220px] w-[220px] items-center justify-center rounded-2xl border border-black/[0.08] bg-white p-2 shadow-sm">
                {qr ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={qr} alt="TOTP QR code" className="h-full w-full" />
                ) : (
                  <span className="flex flex-col items-center gap-2 text-[#161615]/40">
                    <QrCodeIcon className="h-8 w-8" />
                    <span className="text-xs">Generating…</span>
                  </span>
                )}
              </div>
              <p className="flex items-center gap-1.5 text-center text-[11px] font-medium text-[#161615]/50">
                <QrCodeIcon className="h-3.5 w-3.5 shrink-0" /> Scan with your authenticator app — it will show as “Rightful ID”
              </p>
            </div>

            {/* manual fallback + verify */}
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#161615]/45">Can&apos;t scan? Enter manually</p>
              <div className="mt-2 flex items-center gap-2">
                <code className="min-w-0 flex-1 truncate rounded-xl border border-black/[0.08] bg-white px-3 py-2 font-mono text-xs font-semibold text-[#161615]">
                  {totp.secret}
                </code>
                <button
                  type="button"
                  onClick={copySecret}
                  className="flex shrink-0 items-center gap-1.5 rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-xs font-semibold text-[#161615]/60 transition hover:bg-[#efefec] hover:text-[#161615]"
                >
                  <CopyIcon className="h-3.5 w-3.5" />
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>

              <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-[#161615]/45">Enter the 6-digit code</p>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <input
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value)}
                  placeholder="123456"
                  inputMode="numeric"
                  maxLength={6}
                  className="w-full rounded-xl border border-black/[0.08] bg-white px-4 py-2.5 text-sm font-semibold tracking-[0.3em] text-[#161615] focus:border-[#13694b] focus:outline-none focus:ring-4 focus:ring-[#13694b]/10"
                />
              </div>
              <div className="mt-2 flex gap-2">
                  <button type="button" className={btnCls} disabled={busy === "totp-verify" || totpCode.length < 6} onClick={confirmTotp}>
                    Verify
                  </button>
                  <button type="button" className={ghostCls} disabled={busy !== null} onClick={() => setTotp(null)}>
                    Cancel
                  </button>
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-[#161615]/45">
                Codes rotate every 30 seconds. If verification keeps failing, set your phone&rsquo;s clock to
                automatic (network time) and scan the QR again — each setup creates a fresh code.
              </p>
            </div>
          </div>
        )}

        {totpRegistered && (
          <button
            type="button"
            className={`${ghostCls} mt-4 !text-[#c14b41] hover:!bg-rose-50`}
            disabled={busy === "totp-remove"}
            onClick={removeTotp}
          >
            Remove authenticator
          </button>
        )}
      </div>

      {/* -------- OTP email / SMS -------- */}
      <div className="mt-7 border-t border-black/[0.06] pt-6">
        <p className="text-sm font-bold text-[#161615]">One-time codes</p>
        <p className="mt-0.5 text-xs text-[#161615]/50">Receive a login code by email or SMS.</p>
        <div className="mt-4 flex flex-wrap gap-2">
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
      <div className="mt-7 border-t border-black/[0.06] pt-6">
        <p className="text-sm font-bold text-[#161615]">Recovery codes</p>
        <p className="mt-0.5 text-xs text-[#161615]/50">Single-use backup codes if you lose your second factor.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className={ghostCls} disabled={busy === "codes"} onClick={genCodes}>
            Generate codes
          </button>
          <button type="button" className={ghostCls} disabled={busy === "codes-remove"} onClick={removeCodes}>
            Remove codes
          </button>
        </div>
        {codes && codes.length > 0 && (
          <div className="mt-4 grid grid-cols-2 gap-2 rounded-2xl bg-[#f6f6f4] p-4 sm:grid-cols-3">
            {codes.map((c, i) => (
              <span key={i} className="font-mono text-xs font-semibold text-[#161615]/70">
                {c}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* -------- passkeys -------- */}
      <div className="mt-7 border-t border-black/[0.06] pt-6">
        <p className="text-sm font-bold text-[#161615]">Passkeys / security keys</p>
        <p className="mt-0.5 text-xs text-[#161615]/50">
          Passkeys are added while you sign in (Face ID / Touch ID / security key). Registered passkeys appear here.
        </p>
        {passkeys.length === 0 ? (
          <div className="mt-4 flex flex-col items-center gap-2 rounded-2xl border border-dashed border-black/[0.12] bg-[#f6f6f4]/60 px-6 py-8 text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-[#161615]/40 shadow-sm">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2.5 8.5A6.5 6.5 0 0 1 15 6.8a4.5 4.5 0 1 1 1.4 8.8H9" />
                <circle cx="9" cy="15.5" r="2.5" />
              </svg>
            </span>
            <p className="text-sm font-semibold text-[#161615]">No passkeys yet</p>
            <p className="max-w-sm text-xs text-[#161615]/50">
              Add one on the next sign-in — choose &quot;Use a passkey&quot; on the login page and your device will create it.
            </p>
          </div>
        ) : (
          <ul className="mt-4 space-y-2">
            {passkeys.map((k) => (
              <li
                key={k.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-black/[0.08] bg-white px-4 py-2.5"
              >
                <span className="flex items-center gap-2 truncate text-sm font-medium text-[#161615]">
                  <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-[#13694b]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M2.5 8.5A6.5 6.5 0 0 1 15 6.8a4.5 4.5 0 1 1 1.4 8.8H9" />
                    <circle cx="9" cy="15.5" r="2.5" />
                  </svg>
                  {k.name || k.id || "Passkey"}
                </span>
                <button
                  type="button"
                  className="text-xs font-semibold text-[#c14b41] underline-offset-2 hover:underline disabled:opacity-50"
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
    </section>
  );
}

/** Build an otpauth:// URI with the Rightful ID issuer so the user's
 *  authenticator app shows "Rightful ID: <email>" instead of "ZITADEL:<email>".
 *  The secret is the one Zitadel issued, so codes verify normally. */
function buildOtpauth(secret: string, email?: string): string {
  if (!secret) return "";
  const issuer = encodeURIComponent(TOTP_ISSUER); // "Rightful ID" -> "Rightful%20ID"
  const label = email ? `${issuer}:${email}` : issuer;
  return `otpauth://totp/${label}?secret=${encodeURIComponent(secret)}&issuer=${issuer}`;
}
