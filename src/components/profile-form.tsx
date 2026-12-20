"use client";

import { useRef, useState } from "react";
import { CameraIcon, CheckIcon, CopyIcon, MailIcon, TrashIcon } from "./icons";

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

/* Shared field styles — hairline borders, Rightful green focus, floating labels. */
const fieldCls =
  "w-full rounded-2xl border border-black/10 bg-white px-4 pb-2.5 pt-6 text-sm font-medium text-[#0a0a0a] transition hover:border-black/20 focus:border-[#13694b] focus:outline-none focus:ring-4 focus:ring-[#13694b]/10";
const floatLabelCls =
  "pointer-events-none absolute left-4 top-2 text-[10px] font-semibold uppercase tracking-wide text-[#161615]/45";

/** Resize an image file to a 256px JPEG data URL client-side (canvas), so the
 *  avatar stays small enough for Zitadel user metadata. */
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

function ChevronDown() {
  return (
    <svg
      className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#161615]/40"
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

export function ProfileForm({ initial }: { initial: ProfileData }) {
  const [givenName, setGivenName] = useState(initial.givenName);
  const [familyName, setFamilyName] = useState(initial.familyName);
  const [nickName, setNickName] = useState(initial.nickName);
  const [language, setLanguage] = useState(initial.preferredLanguage || "en");
  const [gender, setGender] = useState(initial.gender || "");
  const [avatar, setAvatar] = useState<string | null>(initial.avatar);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [idCopied, setIdCopied] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/me/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ givenName, familyName, nickName, preferredLanguage: language, gender }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? "save_failed");
      setMessage({ kind: "ok", text: "Profile updated." });
    } catch {
      setMessage({ kind: "err", text: "Could not save your profile. Try again." });
    } finally {
      setSaving(false);
    }
  }

  async function onPickFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setMessage({ kind: "err", text: "Please choose an image file." });
      return;
    }
    setUploading(true);
    setMessage(null);
    try {
      const data = await resizeToJpeg(file);
      const res = await fetch("/api/me/avatar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? "upload_failed");
      setAvatar(data.slice(data.indexOf(",") + 1));
      setMessage({ kind: "ok", text: "Profile photo updated." });
    } catch {
      setMessage({ kind: "err", text: "Could not upload the photo. Try a smaller image." });
    } finally {
      setUploading(false);
    }
  }

  async function removeAvatar() {
    setUploading(true);
    setMessage(null);
    try {
      const res = await fetch("/api/me/avatar", { method: "DELETE" });
      if (!res.ok) throw new Error("delete_failed");
      setAvatar(null);
      setMessage({ kind: "ok", text: "Profile photo removed." });
    } catch {
      setMessage({ kind: "err", text: "Could not remove the photo." });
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

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_340px] xl:gap-8">
      {/* ---------------- left: user information ---------------- */}
      <div className="min-w-0">
        <h2 className="text-lg font-bold tracking-tight text-[#0a0a0a] md:text-xl">User information</h2>
        <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-[#161615]/55">
          Here you can edit public information about yourself. Changes apply to your
          Rightful ID account across all connected apps.
        </p>

        {/* email — read-only identity summary */}
        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl border border-black/[0.06] bg-[#f6f6f4] px-4 py-3.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#161615]/45 shadow-[0_1px_2px_rgba(22,22,21,0.06)]">
            <MailIcon className="h-[18px] w-[18px]" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-[#161615]/45">Email address</p>
            <p className="truncate text-sm font-semibold text-[#0a0a0a]">{initial.email || "—"}</p>
          </div>
          {initial.emailVerified ? (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#e9f6ef] px-3 py-1 text-xs font-semibold text-[#157f4d]">
              <CheckIcon className="h-3.5 w-3.5" /> Verified
            </span>
          ) : (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#fbf3e2] px-3 py-1 text-xs font-semibold text-[#9a6b12]">
              Not verified yet
            </span>
          )}
        </div>

        <form onSubmit={saveProfile} className="mt-6 space-y-5">
          <div>
            <span className="mb-2 block text-xs font-bold uppercase tracking-wide text-[#161615]/45">Full name</span>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="relative">
                <span className={floatLabelCls}>First Name</span>
                <input
                  value={givenName}
                  onChange={(e) => setGivenName(e.target.value)}
                  required
                  maxLength={200}
                  className={fieldCls}
                />
              </div>
              <div className="relative">
                <span className={floatLabelCls}>Last Name</span>
                <input
                  value={familyName}
                  onChange={(e) => setFamilyName(e.target.value)}
                  required
                  maxLength={200}
                  className={fieldCls}
                />
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <div className="relative">
              <span className={floatLabelCls}>Nickname</span>
              <input
                value={nickName}
                onChange={(e) => setNickName(e.target.value)}
                maxLength={200}
                placeholder="—"
                className={`${fieldCls} placeholder:text-[#161615]/25`}
              />
            </div>
            <div className="relative">
              <span className={floatLabelCls}>Language</span>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className={`${fieldCls} appearance-none pr-10`}
              >
                {LANGUAGES.map(([code, label]) => (
                  <option key={code} value={code}>
                    {label}
                  </option>
                ))}
              </select>
              <ChevronDown />
            </div>
            <div className="relative">
              <span className={floatLabelCls}>Gender</span>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className={`${fieldCls} appearance-none pr-10`}
              >
                {GENDERS.map(([code, label]) => (
                  <option key={code || "unset"} value={code}>
                    {label}
                  </option>
                ))}
              </select>
              <ChevronDown />
            </div>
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

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-full bg-[#13694b] px-6 py-3 text-sm font-semibold text-white shadow-[0_2px_10px_rgba(19,105,75,0.3)] transition hover:bg-[#0f5a40] hover:shadow-[0_4px_16px_rgba(19,105,75,0.35)] active:translate-y-px disabled:opacity-50"
            >
              <CheckIcon className="h-4 w-4" />
              {saving ? "Saving…" : "Save changes"}
            </button>
            <p className="text-xs text-[#161615]/40">Changes are applied to all connected apps.</p>
          </div>
        </form>
      </div>

      {/* ---------------- right: profile photo + account details ---------------- */}
      <div className="min-w-0">
        <div className="rounded-3xl border border-black/[0.06] bg-[#f6f6f4] p-6">
          <h3 className="text-xs font-bold uppercase tracking-wide text-[#161615]/45">Profile photo</h3>
          <div className="mt-4 flex flex-col items-center gap-4">
            <div className="relative h-32 w-32 overflow-hidden rounded-full ring-4 ring-white shadow-[0_10px_28px_-10px_rgba(19,105,75,0.4)] transition hover:shadow-[0_12px_32px_-10px_rgba(19,105,75,0.5)]">
              {avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={`data:image/jpeg;base64,${avatar}`} alt="Profile" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#17171c] to-[#13694b] text-3xl font-bold text-white">
                  {initials}
                </div>
              )}
            </div>
            <input ref={fileRef} type="file" accept="image/*" onChange={onPickFile} className="hidden" />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="inline-flex items-center gap-2 rounded-full border border-black/[0.10] bg-white px-4 py-2.5 text-sm font-semibold text-[#161615]/75 transition hover:border-[#13694b]/40 hover:text-[#13694b] hover:shadow-sm disabled:opacity-50"
            >
              <CameraIcon className="h-4 w-4" />
              {uploading ? "Uploading…" : "Upload new"}
            </button>
            {avatar && (
              <button
                type="button"
                onClick={removeAvatar}
                disabled={uploading}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#161615]/45 underline-offset-2 transition hover:text-[#c14b41] hover:underline disabled:opacity-50"
              >
                <TrashIcon className="h-3.5 w-3.5" />
                Remove photo
              </button>
            )}
          </div>

          <div className="mt-6 space-y-2.5 border-t border-black/[0.07] pt-5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <dt className="shrink-0 text-[#161615]/45">Account ID</dt>
              <dd className="flex min-w-0 items-center gap-1.5">
                <span className="truncate font-mono text-[#0a0a0a]">{initial.userId}</span>
                <button
                  type="button"
                  onClick={copyUserId}
                  aria-label="Copy account ID"
                  className="shrink-0 rounded-md p-1 text-[#161615]/35 transition hover:bg-black/[0.05] hover:text-[#13694b]"
                >
                  {idCopied ? <CheckIcon className="h-3.5 w-3.5 text-[#157f4d]" /> : <CopyIcon className="h-3.5 w-3.5" />}
                </button>
              </dd>
            </div>
            {initial.createdAt && (
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[#161615]/45">Member since</dt>
                <dd className="font-medium text-[#0a0a0a]">{new Date(initial.createdAt).toLocaleDateString()}</dd>
              </div>
            )}
            {initial.passwordChanged && (
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[#161615]/45">Password changed</dt>
                <dd className="font-medium text-[#0a0a0a]">{new Date(initial.passwordChanged).toLocaleDateString()}</dd>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}