"use client";

import { apiFetch } from "@/lib/client-api";
import { useCallback, useEffect, useId, useState } from "react";
import type { PasskeyInfo } from "@/lib/zitadel-types";
import { ConfirmDialog, RowMenu, useToast } from "./feedback";
import {
  CheckIcon,
  CopyIcon,
  MailIcon,
  PasskeyIcon,
  PhoneIcon,
  QrCodeIcon,
  ShieldCheckIcon,
  SmartphoneCodeIcon,
  TrashIcon,
} from "./icons";
import { brandText, buttonCls, Card, CardHeader, EmptyState, IconChip, inputCls, SettingsRow, StatusPill } from "./ui";

/** A removal waiting for confirmation in the dialog. */
type Pending = { kind: "totp" } | { kind: "codes" } | { kind: "passkey"; id: string; name: string } | null;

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
  const notify = useToast();
  const [pending, setPending] = useState<Pending>(null);
  const [codesCopied, setCodesCopied] = useState(false);
  const uid = useId();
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
      const res = await apiFetch("/api/me/mfa");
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
      const res = await apiFetch("/api/me/changes?limit=100");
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
    try {
      const res = await apiFetch("/api/me/mfa", {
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
      notify("err", "Could not start TOTP setup.");
    }
  }

  async function confirmTotp() {
    try {
      await act("totp-verify", { action: "verify-totp", code: totpCode });
      setTotp(null);
      setTotpCode("");
      setTotpRegistered(true);
      notify("ok", "Authenticator app linked.");
    } catch (err) {
      const reason = (err as Error)?.message;
      notify(
        "err",
        reason === "invalid_code"
          ? "Invalid code. Codes change every 30 seconds: make sure your phone's clock is set automatically, or scan the QR again."
          : "Could not verify the code. Try again.",
      );
    }
  }

  async function removeTotp() {
    try {
      await act("totp-remove", { action: "remove-totp" });
      setTotp(null);
      setTotpRegistered(false);
      setPending(null);
      notify("ok", "Authenticator app removed.");
    } catch {
      notify("err", "Could not remove authenticator.");
    }
  }

  async function addOtp(kind: "email" | "sms") {
    try {
      await act(`otp-${kind}`, { action: kind === "email" ? "add-otp-email" : "add-otp-sms" });
      notify("ok", `One-time codes enabled for ${kind === "sms" ? "SMS" : "email"}.`);
    } catch {
      notify("err", `Could not enable ${kind === "sms" ? "SMS" : "email"} codes.`);
    }
  }

  async function removeOtp(kind: "email" | "sms") {
    try {
      await act(`otp-${kind}-remove`, { action: kind === "email" ? "remove-otp-email" : "remove-otp-sms" });
      notify("ok", `${kind === "sms" ? "SMS" : "Email"} codes disabled.`);
    } catch {
      notify("err", `Could not disable ${kind === "sms" ? "SMS" : "email"} codes.`);
    }
  }

  async function genCodes() {
    try {
      const data = await act("codes", { action: "generate-recovery-codes" });
      setCodes(data.recoveryCodes ?? []);
    } catch {
      notify("err", "Could not generate recovery codes.");
    }
  }

  async function removeCodes() {
    try {
      await act("codes-remove", { action: "remove-recovery-codes" });
      setCodes(null);
      setPending(null);
      notify("ok", "Recovery codes removed.");
    } catch {
      notify("err", "Could not remove recovery codes.");
    }
  }

  async function removePasskey(id: string) {
    try {
      await act(`pk-${id}`, { action: "remove-passkey", passkeyId: id });
      setPasskeys((p) => p.filter((k) => k.id !== id));
      setPending(null);
      notify("ok", "Passkey removed.");
    } catch {
      notify("err", "Could not remove passkey.");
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

  function copyCodes() {
    if (!codes?.length) return;
    navigator.clipboard?.writeText(codes.join("\n")).then(
      () => {
        setCodesCopied(true);
        setTimeout(() => setCodesCopied(false), 1600);
      },
      () => {},
    );
  }

  function confirmPending() {
    if (!pending) return;
    if (pending.kind === "totp") removeTotp();
    else if (pending.kind === "codes") removeCodes();
    else removePasskey(pending.id);
  }

  const protectedAccount = totpRegistered || passkeys.length > 0;
  const pendingBusy =
    pending?.kind === "totp"
      ? busy === "totp-remove"
      : pending?.kind === "codes"
        ? busy === "codes-remove"
        : pending?.kind === "passkey"
          ? busy === `pk-${pending.id}`
          : false;

  return (
    <Card id="two-factor" padded={false} labelledBy={`${uid}-title`}>
      <CardHeader
        id={`${uid}-title`}
        icon={<ShieldCheckIcon className="h-[18px] w-[18px]" />}
        title="Two-factor authentication"
        description="Add a second step after your password, so a stolen password alone is not enough."
        action={
          protectedAccount ? (
            <StatusPill tone="ok">Protected</StatusPill>
          ) : (
            <StatusPill tone="warn">Not set up</StatusPill>
          )
        }
      />

      {/* -------- TOTP -------- */}
      <SettingsRow
        label="Authenticator app"
        description="Google Authenticator, Authy, 1Password or similar. Shows as “Rightful ID” in the app."
      >
        <div className="flex flex-wrap items-center gap-3">
          <IconChip size="sm">
            <SmartphoneCodeIcon className="h-4 w-4" />
          </IconChip>
          <span className="min-w-0 flex-1 text-sm text-fg">
            {totpRegistered ? "Authenticator linked" : "No authenticator linked"}
          </span>
          {totpRegistered ? <StatusPill tone="ok">Active</StatusPill> : <StatusPill>Off</StatusPill>}
          {!totp && (
            <button
              type="button"
              className={totpRegistered ? buttonCls.secondary : buttonCls.primary}
              disabled={busy === "totp-start"}
              onClick={startTotp}
            >
              {busy === "totp-start" ? "Starting…" : totpRegistered ? "Set up again" : "Set up"}
            </button>
          )}
          {totpRegistered && !totp && (
            <button
              type="button"
              className={buttonCls.danger}
              disabled={busy === "totp-remove"}
              onClick={() => setPending({ kind: "totp" })}
            >
              Remove
            </button>
          )}
        </div>

        {totp && (
          <div className="mt-4 grid gap-5 rounded-xl border border-line bg-thead p-4 sm:p-5 md:grid-cols-[auto_minmax(0,1fr)]">
            {/* QR (a QR code needs a light background to scan) */}
            <div className="flex flex-col items-center gap-2">
              <div className="flex h-[188px] w-[188px] items-center justify-center rounded-xl border border-line bg-white p-2">
                {qr ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={qr} alt="QR code for your authenticator app" className="h-full w-full" />
                ) : (
                  <span className="flex flex-col items-center gap-2 text-fg-muted">
                    <QrCodeIcon className="h-8 w-8" />
                    <span className="text-xs">Generating…</span>
                  </span>
                )}
              </div>
              <p className="max-w-[188px] text-center text-xs text-fg-muted">Scan with your authenticator app</p>
            </div>

            <div className="min-w-0">
              <p className="text-xs font-medium text-fg-muted">Can&apos;t scan? Enter this key manually</p>
              <div className="mt-1.5 flex items-center gap-2">
                <code className="min-w-0 flex-1 truncate rounded-lg border border-line bg-surface px-3 py-2 font-mono text-xs text-fg">
                  {totp.secret}
                </code>
                <button type="button" onClick={copySecret} className={buttonCls.secondary}>
                  {copied ? <CheckIcon className="h-4 w-4" /> : <CopyIcon className="h-4 w-4" />}
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>

              <label htmlFor={`${uid}-totp`} className="mt-4 block text-xs font-medium text-fg-muted">
                Enter the 6-digit code from the app
              </label>
              <input
                id={`${uid}-totp`}
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && totpCode.length >= 6 && busy !== "totp-verify") confirmTotp();
                }}
                placeholder="123456"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                className={`${inputCls} mt-1.5 font-mono tracking-[0.3em] sm:max-w-[220px]`}
              />
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  className={buttonCls.primary}
                  disabled={busy === "totp-verify" || totpCode.length < 6}
                  onClick={confirmTotp}
                >
                  {busy === "totp-verify" ? "Verifying…" : "Verify and turn on"}
                </button>
                <button type="button" className={buttonCls.ghost} disabled={busy !== null} onClick={() => setTotp(null)}>
                  Cancel
                </button>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-fg-muted">
                Codes change every 30 seconds. If verification keeps failing, set your phone&rsquo;s clock to automatic
                (network time) and scan the QR again. Each setup creates a fresh key.
              </p>
            </div>
          </div>
        )}
      </SettingsRow>

      {/* -------- OTP email / SMS -------- */}
      <SettingsRow label="One-time codes" description="Get a sign-in code by email or text message.">
        <ul className="divide-y divide-line rounded-xl border border-line">
          {(
            [
              ["email", "Email codes", MailIcon],
              ["sms", "SMS codes", PhoneIcon],
            ] as const
          ).map(([kind, label, Icon]) => (
            <li key={kind} className="flex flex-wrap items-center gap-3 px-3.5 py-3">
              <Icon className="h-4 w-4 shrink-0 text-fg-muted" />
              <span className="min-w-0 flex-1 text-sm text-fg">{label}</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  className={buttonCls.secondary}
                  disabled={busy === `otp-${kind}`}
                  onClick={() => addOtp(kind)}
                >
                  Enable
                </button>
                <button
                  type="button"
                  className={buttonCls.ghost}
                  disabled={busy === `otp-${kind}-remove`}
                  onClick={() => removeOtp(kind)}
                >
                  Disable
                </button>
              </div>
            </li>
          ))}
        </ul>
      </SettingsRow>

      {/* -------- recovery codes -------- */}
      <SettingsRow
        label="Recovery codes"
        description="Single-use backup codes for when you lose your second factor. Generating new codes replaces the old ones."
      >
        <div className="flex flex-wrap gap-2">
          <button type="button" className={buttonCls.secondary} disabled={busy === "codes"} onClick={genCodes}>
            {busy === "codes" ? "Generating…" : "Generate codes"}
          </button>
          <button
            type="button"
            className={buttonCls.ghost}
            disabled={busy === "codes-remove"}
            onClick={() => setPending({ kind: "codes" })}
          >
            Remove codes
          </button>
        </div>
        {codes && codes.length > 0 && (
          <div className="mt-4 rounded-xl border border-line bg-thead p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-medium text-fg">Save these codes somewhere safe. They are shown only once.</p>
              <button type="button" onClick={copyCodes} className={buttonCls.secondary}>
                {codesCopied ? <CheckIcon className="h-4 w-4" /> : <CopyIcon className="h-4 w-4" />}
                {codesCopied ? "Copied" : "Copy all"}
              </button>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {codes.map((c, i) => (
                <span
                  key={i}
                  className="rounded-lg border border-line bg-surface px-2.5 py-1.5 text-center font-mono text-xs text-fg"
                >
                  {c}
                </span>
              ))}
            </div>
          </div>
        )}
      </SettingsRow>

      {/* -------- passkeys -------- */}
      <SettingsRow
        label="Passkeys and security keys"
        description="Face ID, Touch ID, Windows Hello or a hardware key. Add one on the sign-in page by choosing “Use a passkey”."
      >
        {passkeys.length === 0 ? (
          <div className="rounded-xl border border-dashed border-line">
            <EmptyState icon={<PasskeyIcon className="h-5 w-5" />} title="No passkeys yet" className="!py-7">
              Your device creates one the next time you choose &quot;Use a passkey&quot; while signing in.
            </EmptyState>
          </div>
        ) : (
          <ul className="divide-y divide-line rounded-xl border border-line">
            {passkeys.map((k) => {
              const name = brandText(k.name) || k.id || "Passkey";
              return (
                <li key={k.id} className="flex items-center gap-3 px-3.5 py-2.5">
                  <IconChip size="sm" tone="accent">
                    <PasskeyIcon className="h-4 w-4" />
                  </IconChip>
                  <span className="min-w-0 flex-1 truncate text-sm font-medium text-fg">{name}</span>
                  <StatusPill tone="ok" className="hidden sm:inline-flex">
                    Active
                  </StatusPill>
                  <RowMenu
                    label={`Actions for ${name}`}
                    items={[
                      {
                        label: "Remove passkey",
                        icon: <TrashIcon />,
                        danger: true,
                        disabled: busy === `pk-${k.id}` || !k.id,
                        onSelect: () => k.id && setPending({ kind: "passkey", id: k.id, name }),
                      },
                    ]}
                  />
                </li>
              );
            })}
          </ul>
        )}
      </SettingsRow>

      <ConfirmDialog
        open={pending !== null}
        tone="danger"
        title={
          pending?.kind === "totp"
            ? "Remove authenticator app?"
            : pending?.kind === "codes"
              ? "Remove recovery codes?"
              : "Remove passkey?"
        }
        description={
          pending?.kind === "totp"
            ? "You will no longer be asked for a code from your authenticator app when you sign in."
            : pending?.kind === "codes"
              ? "Your existing recovery codes will stop working. You can generate new ones at any time."
              : pending?.kind === "passkey"
                ? `“${pending.name}” will no longer be able to sign you in.`
                : undefined
        }
        confirmLabel="Remove"
        busyLabel="Removing…"
        busy={pendingBusy}
        onConfirm={confirmPending}
        onClose={() => setPending(null)}
      />
    </Card>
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
