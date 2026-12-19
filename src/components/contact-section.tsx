"use client";

import { useState } from "react";
import { CheckIcon } from "./icons";

interface ContactData {
  email: string;
  emailVerified: boolean;
  phone: string;
  phoneVerified: boolean;
}

type Toast = { kind: "ok" | "err"; text: string } | null;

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
    const res = await fetch(url, {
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

  const inputCls =
    "w-full rounded-xl border-2 border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-900 transition focus:border-pink-500 focus:outline-none focus:ring-4 focus:ring-pink-500/10";
  const btnCls =
    "rounded-xl bg-gradient-to-r from-pink-500 to-fuchsia-500 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-pink-500/25 transition hover:opacity-90 disabled:opacity-50";
  const ghostCls =
    "rounded-xl border-2 border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-pink-300 hover:text-pink-600 disabled:opacity-50";

  return (
    <div className="rounded-2xl border border-slate-200 p-6">
      <h3 className="text-base font-bold text-slate-900">Contact methods</h3>
      <p className="mt-1 text-sm text-slate-500">
        Used for login, verification and recovery. Verify a new address before it becomes active.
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

      {/* -------- email -------- */}
      <div className="mt-6 border-t border-slate-100 pt-5">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-700">Email address</p>
            <p className="truncate text-sm text-slate-500">{email || "—"}</p>
          </div>
          {emailVerified ? (
            <span className="flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-600">
              <CheckIcon className="h-3.5 w-3.5" /> Verified
            </span>
          ) : (
            <span className="shrink-0 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-600">
              Unverified
            </span>
          )}
        </div>

        {!editingEmail && !awaitingEmailCode && (
          <button type="button" className={`${ghostCls} mt-3`} onClick={() => { setEditingEmail(true); setEmailDraft(email); }}>
            Change email
          </button>
        )}

        {editingEmail && (
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input
              type="email"
              value={emailDraft}
              onChange={(e) => setEmailDraft(e.target.value)}
              placeholder="new@email.com"
              className={inputCls}
            />
            <div className="flex gap-2">
              <button type="button" className={btnCls} disabled={busy || !emailDraft} onClick={saveEmail}>
                Send code
              </button>
              <button type="button" className={ghostCls} disabled={busy} onClick={() => setEditingEmail(false)}>
                Cancel
              </button>
            </div>
          </div>
        )}

        {awaitingEmailCode && (
          <div className="mt-3">
            <p className="text-xs text-slate-500">Enter the code sent to {email}:</p>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row">
              <input
                value={emailCode}
                onChange={(e) => setEmailCode(e.target.value)}
                placeholder="Verification code"
                inputMode="numeric"
                className={inputCls}
              />
              <div className="flex gap-2">
                <button type="button" className={btnCls} disabled={busy || !emailCode} onClick={verifyEmail}>
                  Verify
                </button>
                <button type="button" className={ghostCls} disabled={busy} onClick={resendEmail}>
                  Resend
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* -------- phone -------- */}
      <div className="mt-6 border-t border-slate-100 pt-5">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-700">Phone number</p>
            <p className="truncate text-sm text-slate-500">{phone || "No phone added"}</p>
          </div>
          {phone &&
            (phoneVerified ? (
              <span className="flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-600">
                <CheckIcon className="h-3.5 w-3.5" /> Verified
              </span>
            ) : (
              <span className="shrink-0 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-600">
                Unverified
              </span>
            ))}
        </div>

        {!editingPhone && !awaitingPhoneCode && (
          <div className="mt-3 flex gap-2">
            <button type="button" className={ghostCls} onClick={() => { setEditingPhone(true); setPhoneDraft(phone); }}>
              {phone ? "Change phone" : "Add phone"}
            </button>
            {phone && (
              <button type="button" className={ghostCls} disabled={busy} onClick={removePhone}>
                Remove
              </button>
            )}
          </div>
        )}

        {editingPhone && (
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input
              type="tel"
              value={phoneDraft}
              onChange={(e) => setPhoneDraft(e.target.value)}
              placeholder="+91XXXXXXXXXX"
              className={inputCls}
            />
            <div className="flex gap-2">
              <button type="button" className={btnCls} disabled={busy || !phoneDraft} onClick={savePhone}>
                Send code
              </button>
              <button type="button" className={ghostCls} disabled={busy} onClick={() => setEditingPhone(false)}>
                Cancel
              </button>
            </div>
          </div>
        )}

        {awaitingPhoneCode && (
          <div className="mt-3">
            <p className="text-xs text-slate-500">Enter the SMS code sent to {phone}:</p>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row">
              <input
                value={phoneCode}
                onChange={(e) => setPhoneCode(e.target.value)}
                placeholder="Verification code"
                inputMode="numeric"
                className={inputCls}
              />
              <div className="flex gap-2">
                <button type="button" className={btnCls} disabled={busy || !phoneCode} onClick={verifyPhone}>
                  Verify
                </button>
                <button type="button" className={ghostCls} disabled={busy} onClick={resendPhone}>
                  Resend
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}