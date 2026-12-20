"use client";

import { apiFetch } from "@/lib/client-api";
import * as ui from "./ui";
import { useState } from "react";
import { CheckIcon, MailIcon, PhoneIcon, XIcon } from "./icons";

interface ContactData {
  email: string;
  emailVerified: boolean;
  phone: string;
  phoneVerified: boolean;
}

type Toast = { kind: "ok" | "err"; text: string } | null;

/* Shared control styles */
const inputCls = ui.inputCls;
const btnCls = ui.buttonCls.accent;
const ghostCls = ui.buttonCls.secondary;
const dangerGhostCls = ui.buttonCls.danger;

/** Email + phone contact card: change address, enter verification code,
 *  resend, or remove. Mirrors the Zitadel user contact methods. */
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
  const [toast, setToast] = useState<Toast>(null);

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
    setToast(null);
    try {
      await call("/api/me/email", "PUT", { email: emailDraft });
      setEmail(emailDraft);
      setEmailVerified(false);
      setAwaitingEmailCode(true);
      setEditingEmail(false);
      setToast({ kind: "ok", text: "Verification code sent to your new email." });
    } catch {
      setToast({ kind: "err", text: "Could not change email. Try again." });
    } finally {
      setBusy(false);
    }
  }

  async function verifyEmail() {
    setBusy(true);
    setToast(null);
    try {
      await call("/api/me/email", "POST", { action: "verify", code: emailCode });
      setEmailVerified(true);
      setAwaitingEmailCode(false);
      setEmailCode("");
      setToast({ kind: "ok", text: "Email verified." });
    } catch {
      setToast({ kind: "err", text: "Invalid or expired code." });
    } finally {
      setBusy(false);
    }
  }

  async function resendEmail() {
    setBusy(true);
    try {
      await call("/api/me/email", "POST", { action: "resend" });
      setToast({ kind: "ok", text: "Verification code resent." });
    } catch {
      setToast({ kind: "err", text: "Could not resend code." });
    } finally {
      setBusy(false);
    }
  }

  async function savePhone() {
    setBusy(true);
    setToast(null);
    try {
      await call("/api/me/phone", "PUT", { phone: phoneDraft });
      setPhone(phoneDraft);
      setPhoneVerified(false);
      setAwaitingPhoneCode(true);
      setEditingPhone(false);
      setToast({ kind: "ok", text: "Verification code sent by SMS." });
    } catch {
      setToast({ kind: "err", text: "Could not change phone. Try again." });
    } finally {
      setBusy(false);
    }
  }

  async function verifyPhone() {
    setBusy(true);
    setToast(null);
    try {
      await call("/api/me/phone", "POST", { action: "verify", code: phoneCode });
      setPhoneVerified(true);
      setAwaitingPhoneCode(false);
      setPhoneCode("");
      setToast({ kind: "ok", text: "Phone verified." });
    } catch {
      setToast({ kind: "err", text: "Invalid or expired code." });
    } finally {
      setBusy(false);
    }
  }

  async function resendPhone() {
    setBusy(true);
    try {
      await call("/api/me/phone", "POST", { action: "resend" });
      setToast({ kind: "ok", text: "Verification code resent." });
    } catch {
      setToast({ kind: "err", text: "Could not resend code." });
    } finally {
      setBusy(false);
    }
  }

  async function removePhone() {
    setBusy(true);
    setToast(null);
    try {
      await call("/api/me/phone", "DELETE");
      setPhone("");
      setPhoneVerified(false);
      setToast({ kind: "ok", text: "Phone removed." });
    } catch {
      setToast({ kind: "err", text: "Could not remove phone." });
    } finally {
      setBusy(false);
    }
  }

  function VerifiedBadge({ ok }: { ok: boolean }) {
    return ok ? (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-ok-muted px-3 py-1 text-xs font-semibold text-ok-fg">
        <CheckIcon className="h-3.5 w-3.5" /> Verified
      </span>
    ) : (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-warn-muted px-3 py-1 text-xs font-semibold text-warn-fg">
        Unverified
      </span>
    );
  }

  return (
    <section aria-label="Contact methods">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h3 className="text-lg font-semibold tracking-tight text-fg md:text-xl">Contact methods</h3>
          <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-fg-muted">
            Used for login, verification and recovery. Verify a new address before it becomes active.
          </p>
        </div>
      </div>

      {toast && (
        <div className="mt-5">
          <div
            className={
              toast.kind === "ok"
                ? "flex items-start justify-between gap-3 rounded-lg bg-ok-muted px-4 py-3 text-sm font-medium text-ok-fg"
                : "flex items-start justify-between gap-3 rounded-lg bg-danger-muted px-4 py-3 text-sm font-medium text-danger-fg"
            }
            role="status"
          >
            <span>{toast.text}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss"
              className="-mr-1 shrink-0 rounded-md p-0.5 opacity-60 transition hover:opacity-100"
            >
              <XIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* two independent method cards — side by side on wide screens */}
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {/* ---------------- email ---------------- */}
        <div className="flex flex-col rounded-xl border border-line bg-surface p-6 shadow-low">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted text-fg-muted">
                <MailIcon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-fg-muted">Email address</p>
                <p className="truncate text-sm font-semibold text-fg">{email || "—"}</p>
              </div>
            </div>
            <VerifiedBadge ok={emailVerified} />
          </div>

          <div className="mt-5 flex-1">
            {!editingEmail && !awaitingEmailCode && (
              <button
                type="button"
                className={ghostCls}
                onClick={() => {
                  setEditingEmail(true);
                  setEmailDraft(email);
                }}
              >
                Change email
              </button>
            )}

            {editingEmail && (
              <div className="space-y-2.5">
                <input
                  type="email"
                  value={emailDraft}
                  onChange={(e) => setEmailDraft(e.target.value)}
                  placeholder="new@email.com"
                  className={inputCls}
                  autoFocus
                />
                <div className="flex flex-wrap gap-2">
                  <button type="button" className={btnCls} disabled={busy || !emailDraft} onClick={saveEmail}>
                    Send code
                  </button>
                  <button
                    type="button"
                    className={ghostCls}
                    disabled={busy}
                    onClick={() => setEditingEmail(false)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {awaitingEmailCode && (
              <div className="space-y-2.5">
                <p className="text-xs text-fg-muted">Enter the code sent to {email}:</p>
                <input
                  value={emailCode}
                  onChange={(e) => setEmailCode(e.target.value)}
                  placeholder="Verification code"
                  inputMode="numeric"
                  className={`${inputCls} tracking-widest`}
                  autoFocus
                />
                <div className="flex flex-wrap gap-2">
                  <button type="button" className={btnCls} disabled={busy || !emailCode} onClick={verifyEmail}>
                    Verify
                  </button>
                  <button type="button" className={ghostCls} disabled={busy} onClick={resendEmail}>
                    Resend code
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ---------------- phone ---------------- */}
        <div className="flex flex-col rounded-xl border border-line bg-surface p-6 shadow-low">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted text-fg-muted">
                <PhoneIcon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-fg-muted">Phone number</p>
                <p className="truncate text-sm font-semibold text-fg">{phone || "No phone added"}</p>
              </div>
            </div>
            {phone && <VerifiedBadge ok={phoneVerified} />}
          </div>

          <div className="mt-5 flex-1">
            {!editingPhone && !awaitingPhoneCode && (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className={ghostCls}
                  onClick={() => {
                    setEditingPhone(true);
                    setPhoneDraft(phone);
                  }}
                >
                  {phone ? "Change phone" : "Add phone"}
                </button>
                {phone && (
                  <button type="button" className={dangerGhostCls} disabled={busy} onClick={removePhone}>
                    Remove
                  </button>
                )}
              </div>
            )}

            {editingPhone && (
              <div className="space-y-2.5">
                <input
                  type="tel"
                  value={phoneDraft}
                  onChange={(e) => setPhoneDraft(e.target.value)}
                  placeholder="+91XXXXXXXXXX"
                  className={inputCls}
                  autoFocus
                />
                <div className="flex flex-wrap gap-2">
                  <button type="button" className={btnCls} disabled={busy || !phoneDraft} onClick={savePhone}>
                    Send code
                  </button>
                  <button
                    type="button"
                    className={ghostCls}
                    disabled={busy}
                    onClick={() => setEditingPhone(false)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {awaitingPhoneCode && (
              <div className="space-y-2.5">
                <p className="text-xs text-fg-muted">Enter the SMS code sent to {phone}:</p>
                <input
                  value={phoneCode}
                  onChange={(e) => setPhoneCode(e.target.value)}
                  placeholder="Verification code"
                  inputMode="numeric"
                  className={`${inputCls} tracking-widest`}
                  autoFocus
                />
                <div className="flex flex-wrap gap-2">
                  <button type="button" className={btnCls} disabled={busy || !phoneCode} onClick={verifyPhone}>
                    Verify
                  </button>
                  <button type="button" className={ghostCls} disabled={busy} onClick={resendPhone}>
                    Resend code
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}