"use client";

import { apiFetch } from "@/lib/client-api";
import { useId, useState } from "react";
import { ConfirmDialog, useToast } from "./feedback";
import { MailIcon, PhoneIcon } from "./icons";
import { buttonCls, Card, CardHeader, IconChip, inputCls, SettingsRow, StatusPill } from "./ui";

interface ContactData {
  email: string;
  emailVerified: boolean;
  phone: string;
  phoneVerified: boolean;
}


/** Email + phone contact card: change address, enter verification code,
 *  resend, or remove. */
export function ContactSection({ initial }: { initial: ContactData }) {
  const [email, setEmail] = useState(initial.email);
  const [emailVerified, setEmailVerified] = useState(initial.emailVerified);
  const [phone, setPhone] = useState(initial.phone);
  const [phoneVerified, setPhoneVerified] = useState(initial.phoneVerified);

  // email flow
  const [editingEmail, setEditingEmail] = useState(false);
  const [emailDraft, setEmailDraft] = useState("");
  const [emailCode, setEmailCode] = useState("");
  const [awaitingEmailCode, setAwaitingEmailCode] = useState(false);

  // phone flow
  const [editingPhone, setEditingPhone] = useState(false);
  const [phoneDraft, setPhoneDraft] = useState("");
  const [phoneCode, setPhoneCode] = useState("");
  const [awaitingPhoneCode, setAwaitingPhoneCode] = useState(false);

  const [busy, setBusy] = useState(false);
  const [confirmRemovePhone, setConfirmRemovePhone] = useState(false);
  const notify = useToast();
  const uid = useId();

  async function call(url: string, method: string, body?: unknown) {
    const res = await apiFetch(url, {
      method,
      headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
    if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? "failed");
    return res.json().catch(() => ({}));
  }

  async function saveEmail() {
    setBusy(true);
    try {
      await call("/api/me/email", "PUT", { email: emailDraft });
      setEmail(emailDraft);
      setEmailVerified(false);
      setAwaitingEmailCode(true);
      setEditingEmail(false);
      notify("ok", "Verification code sent to your new email.");
    } catch {
      notify("err", "Could not change email. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function verifyEmail() {
    setBusy(true);
    try {
      await call("/api/me/email", "POST", { action: "verify", code: emailCode });
      setEmailVerified(true);
      setAwaitingEmailCode(false);
      setEmailCode("");
      notify("ok", "Email verified.");
    } catch {
      notify("err", "Invalid or expired code.");
    } finally {
      setBusy(false);
    }
  }

  async function resendEmail() {
    setBusy(true);
    try {
      await call("/api/me/email", "POST", { action: "resend" });
      notify("ok", "Verification code resent.");
    } catch {
      notify("err", "Could not resend code.");
    } finally {
      setBusy(false);
    }
  }

  async function savePhone() {
    setBusy(true);
    try {
      await call("/api/me/phone", "PUT", { phone: phoneDraft });
      setPhone(phoneDraft);
      setPhoneVerified(false);
      setAwaitingPhoneCode(true);
      setEditingPhone(false);
      notify("ok", "Verification code sent by SMS.");
    } catch {
      notify("err", "Could not change phone. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function verifyPhone() {
    setBusy(true);
    try {
      await call("/api/me/phone", "POST", { action: "verify", code: phoneCode });
      setPhoneVerified(true);
      setAwaitingPhoneCode(false);
      setPhoneCode("");
      notify("ok", "Phone verified.");
    } catch {
      notify("err", "Invalid or expired code.");
    } finally {
      setBusy(false);
    }
  }

  async function resendPhone() {
    setBusy(true);
    try {
      await call("/api/me/phone", "POST", { action: "resend" });
      notify("ok", "Verification code resent.");
    } catch {
      notify("err", "Could not resend code.");
    } finally {
      setBusy(false);
    }
  }

  async function removePhone() {
    setBusy(true);
    try {
      await call("/api/me/phone", "DELETE");
      setPhone("");
      setPhoneVerified(false);
      setConfirmRemovePhone(false);
      notify("ok", "Phone removed.");
    } catch {
      notify("err", "Could not remove phone.");
    } finally {
      setBusy(false);
    }
  }

  function VerifiedBadge({ ok }: { ok: boolean }) {
    return ok ? <StatusPill tone="ok">Verified</StatusPill> : <StatusPill tone="warn">Unverified</StatusPill>;
  }

  return (
    <Card padded={false} labelledBy={`${uid}-title`}>
      <CardHeader
        id={`${uid}-title`}
        title="Contact methods"
        description="Used for sign-in, verification and recovery. A new address becomes active once you verify it."
      />

      {/* ---------------- email ---------------- */}
      <SettingsRow label="Email address" description="Where we send sign-in codes and security alerts.">
        <div className="flex flex-wrap items-center gap-3">
          <IconChip size="sm">
            <MailIcon className="h-4 w-4" />
          </IconChip>
          <span className="min-w-0 flex-1 truncate text-sm font-medium text-fg">{email || "—"}</span>
          <VerifiedBadge ok={emailVerified} />
          {!editingEmail && !awaitingEmailCode && (
            <button
              type="button"
              className={buttonCls.secondary}
              onClick={() => {
                setEditingEmail(true);
                setEmailDraft(email);
              }}
            >
              Change
            </button>
          )}
        </div>

        {editingEmail && (
          <div className="mt-4 rounded-xl border border-line bg-thead p-4">
            <label htmlFor={`${uid}-email`} className="mb-1.5 block text-xs text-fg-muted">
              New email address
            </label>
            <input
              id={`${uid}-email`}
              type="email"
              value={emailDraft}
              onChange={(e) => setEmailDraft(e.target.value)}
              placeholder="new@email.com"
              autoComplete="email"
              className={inputCls}
              autoFocus
            />
            <div className="mt-3 flex flex-wrap justify-end gap-2">
              <button type="button" className={buttonCls.ghost} disabled={busy} onClick={() => setEditingEmail(false)}>
                Cancel
              </button>
              <button type="button" className={buttonCls.primary} disabled={busy || !emailDraft} onClick={saveEmail}>
                {busy ? "Sending…" : "Send code"}
              </button>
            </div>
          </div>
        )}

        {awaitingEmailCode && (
          <div className="mt-4 rounded-xl border border-line bg-thead p-4">
            <label htmlFor={`${uid}-email-code`} className="mb-1.5 block text-xs text-fg-muted">
              Enter the code sent to {email}
            </label>
            <input
              id={`${uid}-email-code`}
              value={emailCode}
              onChange={(e) => setEmailCode(e.target.value)}
              placeholder="Verification code"
              inputMode="numeric"
              autoComplete="one-time-code"
              className={`${inputCls} font-mono tracking-[0.2em]`}
              autoFocus
            />
            <div className="mt-3 flex flex-wrap justify-end gap-2">
              <button type="button" className={buttonCls.ghost} disabled={busy} onClick={resendEmail}>
                Resend code
              </button>
              <button type="button" className={buttonCls.accent} disabled={busy || !emailCode} onClick={verifyEmail}>
                Verify
              </button>
            </div>
          </div>
        )}
      </SettingsRow>

      {/* ---------------- phone ---------------- */}
      <SettingsRow label="Phone number" description="Optional. Used for SMS codes and account recovery.">
        <div className="flex flex-wrap items-center gap-3">
          <IconChip size="sm">
            <PhoneIcon className="h-4 w-4" />
          </IconChip>
          <span className={`min-w-0 flex-1 truncate text-sm ${phone ? "font-medium text-fg" : "text-fg-muted"}`}>
            {phone || "No phone added"}
          </span>
          {phone && <VerifiedBadge ok={phoneVerified} />}
          {!editingPhone && !awaitingPhoneCode && (
            <div className="flex gap-2">
              <button
                type="button"
                className={buttonCls.secondary}
                onClick={() => {
                  setEditingPhone(true);
                  setPhoneDraft(phone);
                }}
              >
                {phone ? "Change" : "Add phone"}
              </button>
              {phone && (
                <button type="button" className={buttonCls.danger} disabled={busy} onClick={() => setConfirmRemovePhone(true)}>
                  Remove
                </button>
              )}
            </div>
          )}
        </div>

        {editingPhone && (
          <div className="mt-4 rounded-xl border border-line bg-thead p-4">
            <label htmlFor={`${uid}-phone`} className="mb-1.5 block text-xs text-fg-muted">
              Phone number with country code
            </label>
            <input
              id={`${uid}-phone`}
              type="tel"
              value={phoneDraft}
              onChange={(e) => setPhoneDraft(e.target.value)}
              placeholder="+91XXXXXXXXXX"
              autoComplete="tel"
              className={inputCls}
              autoFocus
            />
            <div className="mt-3 flex flex-wrap justify-end gap-2">
              <button type="button" className={buttonCls.ghost} disabled={busy} onClick={() => setEditingPhone(false)}>
                Cancel
              </button>
              <button type="button" className={buttonCls.primary} disabled={busy || !phoneDraft} onClick={savePhone}>
                {busy ? "Sending…" : "Send code"}
              </button>
            </div>
          </div>
        )}

        {awaitingPhoneCode && (
          <div className="mt-4 rounded-xl border border-line bg-thead p-4">
            <label htmlFor={`${uid}-phone-code`} className="mb-1.5 block text-xs text-fg-muted">
              Enter the SMS code sent to {phone}
            </label>
            <input
              id={`${uid}-phone-code`}
              value={phoneCode}
              onChange={(e) => setPhoneCode(e.target.value)}
              placeholder="Verification code"
              inputMode="numeric"
              autoComplete="one-time-code"
              className={`${inputCls} font-mono tracking-[0.2em]`}
              autoFocus
            />
            <div className="mt-3 flex flex-wrap justify-end gap-2">
              <button type="button" className={buttonCls.ghost} disabled={busy} onClick={resendPhone}>
                Resend code
              </button>
              <button type="button" className={buttonCls.accent} disabled={busy || !phoneCode} onClick={verifyPhone}>
                Verify
              </button>
            </div>
          </div>
        )}
      </SettingsRow>

      <ConfirmDialog
        open={confirmRemovePhone}
        tone="danger"
        title="Remove phone number?"
        description={
          <>
            <span className="font-medium text-fg">{phone}</span> will no longer receive SMS codes or be usable for
            recovery.
          </>
        }
        confirmLabel="Remove phone"
        busyLabel="Removing…"
        busy={busy}
        onConfirm={removePhone}
        onClose={() => setConfirmRemovePhone(false)}
      />
    </Card>
  );
}
