"use client";

import { apiFetch } from "@/lib/client-api";
import { useId, useRef, useState } from "react";
import { useToast } from "./feedback";
import { CameraIcon, CheckIcon, CopyIcon, TrashIcon } from "./icons";
import { buttonCls, Card, CardHeader, inputCls, selectCls, SettingsRow, StatusPill } from "./ui";

export interface ProfileData {
  givenName: string;
  familyName: string;
  nickName: string;
  preferredLanguage: string;
  gender: string;
  email: string;
  emailVerified: boolean;
  userId: string;
  createdAt: string;
  passwordChanged: string;
  avatar: string | null;
}

const LANGUAGES = [
  ["en", "English"],
  ["de", "Deutsch"],
  ["fr", "Français"],
  ["es", "Español"],
  ["it", "Italiano"],
  ["hi", "हिन्दी"],
] as const;

const GENDERS = [
  ["", "Prefer not to say"],
  ["GENDER_FEMALE", "Female"],
  ["GENDER_MALE", "Male"],
  ["GENDER_DIVERSE", "Diverse"],
] as const;

/** Resize an image file to a 256px JPEG data URL client-side (canvas), so the
 *  avatar stays small enough for the account metadata store. */
function resizeToJpeg(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const size = 256;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error("canvas unavailable"));
        return;
      }
      // center-crop to square
      const side = Math.min(img.width, img.height);
      const sx = (img.width - side) / 2;
      const sy = (img.height - side) / 2;
      ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("could not read image"));
    };
    img.src = url;
  });
}


export function ChevronDown() {
  return (
    <svg
      className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function formatDate(value: string): string {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

export function ProfileForm({ initial }: { initial: ProfileData }) {
  const [givenName, setGivenName] = useState(initial.givenName);
  const [familyName, setFamilyName] = useState(initial.familyName);
  const [nickName, setNickName] = useState(initial.nickName);
  const [language, setLanguage] = useState(initial.preferredLanguage || "en");
  const [gender, setGender] = useState(initial.gender || "");
  const [avatar, setAvatar] = useState<string | null>(initial.avatar);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [idCopied, setIdCopied] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const toast = useToast();
  const uid = useId();

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await apiFetch("/api/me/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ givenName, familyName, nickName, preferredLanguage: language, gender }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? "save_failed");
      toast("ok", "Profile updated.");
    } catch {
      toast("err", "Could not save your profile. Try again.");
    } finally {
      setSaving(false);
    }
  }

  async function onPickFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast("err", "Please choose an image file.");
      return;
    }
    setUploading(true);
    try {
      const data = await resizeToJpeg(file);
      const res = await apiFetch("/api/me/avatar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? "upload_failed");
      setAvatar(data.slice(data.indexOf(",") + 1));
      toast("ok", "Profile photo updated.");
    } catch {
      toast("err", "Could not upload the photo. Try a smaller image.");
    } finally {
      setUploading(false);
    }
  }

  async function removeAvatar() {
    setUploading(true);
    try {
      const res = await apiFetch("/api/me/avatar", { method: "DELETE" });
      if (!res.ok) throw new Error("delete_failed");
      setAvatar(null);
      toast("ok", "Profile photo removed.");
    } catch {
      toast("err", "Could not remove the photo.");
    } finally {
      setUploading(false);
    }
  }

  async function copyUserId() {
    try {
      await navigator.clipboard.writeText(initial.userId);
      setIdCopied(true);
      window.setTimeout(() => setIdCopied(false), 1600);
    } catch {
      // clipboard unavailable — cosmetic only, ignore
    }
  }

  const initials =
    ((givenName.trim()[0] ?? "") + (familyName.trim()[0] ?? "")).toUpperCase() || "?";
  const displayName = [givenName, familyName].filter((v) => v.trim()).join(" ");

  return (
    <div className="space-y-6">
      {/* ---------------- identity card ---------------- */}
      <Card padded={false} label="Profile photo and account details">
        <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-6">
          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full ring-1 ring-line">
            {avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={`data:image/jpeg;base64,${avatar}`} alt="Your profile photo" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-accent-muted text-2xl font-semibold text-accent-fg">
                {initials}
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-lg font-semibold tracking-tight text-fg">{displayName || "Your name"}</p>
            <div className="mt-1 flex min-w-0 flex-wrap items-center gap-2">
              <span className="truncate text-sm text-fg-muted">{initial.email || "—"}</span>
              {initial.emailVerified ? (
                <StatusPill tone="ok">Verified</StatusPill>
              ) : (
                <StatusPill tone="warn">Not verified</StatusPill>
              )}
            </div>
            <p className="mt-2 text-xs text-fg-subtle">JPG or PNG. It is cropped to a square and resized for you.</p>
          </div>
          <div className="flex flex-wrap gap-2 sm:justify-end">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={onPickFile}
              className="hidden"
              aria-hidden
              tabIndex={-1}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className={buttonCls.secondary}
            >
              <CameraIcon className="h-4 w-4" />
              {uploading ? "Uploading…" : avatar ? "Change photo" : "Upload photo"}
            </button>
            {avatar && (
              <button type="button" onClick={removeAvatar} disabled={uploading} className={buttonCls.ghost}>
                <TrashIcon className="h-4 w-4" />
                Remove
              </button>
            )}
          </div>
        </div>

        <dl className="grid border-t border-line sm:grid-cols-3">
          <div className="min-w-0 border-b border-line px-5 py-3.5 sm:border-b-0 sm:border-r sm:px-6">
            <dt className="text-xs text-fg-muted">Account ID</dt>
            <dd className="mt-0.5 flex min-w-0 items-center gap-1.5">
              <span className="truncate font-mono text-[13px] text-fg">{initial.userId}</span>
              <button
                type="button"
                onClick={copyUserId}
                aria-label={idCopied ? "Account ID copied" : "Copy account ID"}
                className="shrink-0 rounded-md p-1 text-fg-subtle transition-colors hover:bg-hover hover:text-fg"
              >
                {idCopied ? <CheckIcon className="h-3.5 w-3.5 text-accent-fg" /> : <CopyIcon className="h-3.5 w-3.5" />}
              </button>
            </dd>
          </div>
          <div className="border-b border-line px-5 py-3.5 sm:border-b-0 sm:border-r sm:px-6">
            <dt className="text-xs text-fg-muted">Member since</dt>
            <dd className="mt-0.5 text-[13px] font-medium text-fg">{initial.createdAt ? formatDate(initial.createdAt) : "—"}</dd>
          </div>
          <div className="px-5 py-3.5 sm:px-6">
            <dt className="text-xs text-fg-muted">Password changed</dt>
            <dd className="mt-0.5 text-[13px] font-medium text-fg">
              {initial.passwordChanged ? formatDate(initial.passwordChanged) : "Never"}
            </dd>
          </div>
        </dl>
      </Card>

      {/* ---------------- personal information ---------------- */}
      <Card padded={false} labelledBy={`${uid}-title`}>
        <CardHeader
          id={`${uid}-title`}
          title="Personal information"
          description="Shown to the apps you sign in to with Rightful ID."
        />
        <form onSubmit={saveProfile}>
          <SettingsRow label="Full name" description="Your first and last name.">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor={`${uid}-given`} className="mb-1.5 block text-xs text-fg-muted">
                  First name
                </label>
                <input
                  id={`${uid}-given`}
                  value={givenName}
                  onChange={(e) => setGivenName(e.target.value)}
                  required
                  maxLength={200}
                  autoComplete="given-name"
                  className={inputCls}
                />
              </div>
              <div>
                <label htmlFor={`${uid}-family`} className="mb-1.5 block text-xs text-fg-muted">
                  Last name
                </label>
                <input
                  id={`${uid}-family`}
                  value={familyName}
                  onChange={(e) => setFamilyName(e.target.value)}
                  required
                  maxLength={200}
                  autoComplete="family-name"
                  className={inputCls}
                />
              </div>
            </div>
          </SettingsRow>

          <SettingsRow label="Nickname" description="Optional. How you like to be called." htmlFor={`${uid}-nick`}>
            <input
              id={`${uid}-nick`}
              value={nickName}
              onChange={(e) => setNickName(e.target.value)}
              maxLength={200}
              placeholder="Add a nickname"
              autoComplete="nickname"
              className={`${inputCls} sm:max-w-sm`}
            />
          </SettingsRow>

          <SettingsRow label="Language" description="Used for emails and sign-in pages." htmlFor={`${uid}-lang`}>
            <div className="relative sm:max-w-sm">
              <select id={`${uid}-lang`} value={language} onChange={(e) => setLanguage(e.target.value)} className={selectCls}>
                {LANGUAGES.map(([code, label]) => (
                  <option key={code} value={code}>
                    {label}
                  </option>
                ))}
              </select>
              <ChevronDown />
            </div>
          </SettingsRow>

          <SettingsRow label="Gender" description="Optional." htmlFor={`${uid}-gender`}>
            <div className="relative sm:max-w-sm">
              <select id={`${uid}-gender`} value={gender} onChange={(e) => setGender(e.target.value)} className={selectCls}>
                {GENDERS.map(([code, label]) => (
                  <option key={code || "unset"} value={code}>
                    {label}
                  </option>
                ))}
              </select>
              <ChevronDown />
            </div>
          </SettingsRow>

          <div className="flex flex-col-reverse gap-3 rounded-b-xl border-t border-line bg-thead px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="text-xs text-fg-muted">Changes apply to all connected apps.</p>
            <button type="submit" disabled={saving} className={buttonCls.primary}>
              <CheckIcon className="h-4 w-4" />
              {saving ? "Saving…" : "Save changes"}
            </button>
          </div>
        </form>
      </Card>
    </div>
  );
}
