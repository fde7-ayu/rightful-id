"use client";

import { useRef, useState } from "react";
import { CameraIcon, CheckIcon } from "./icons";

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

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_260px]">
      {/* ---------------- left: user information ---------------- */}
      <div>
        <h2 className="text-lg font-bold text-slate-900">User Information</h2>
        <p className="mt-1 max-w-md text-sm text-slate-500">
          Here you can edit public information about yourself. Changes apply to your
          Rightful ID account across all connected apps.
        </p>

        <form onSubmit={saveProfile} className="mt-6 space-y-5">
          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-slate-700">
              Email address
            </label>
            <div className="relative">
              <input
                id="email"
                type="email"
                value={initial.email}
                disabled
                className="w-full rounded-xl border-2 border-slate-200 bg-slate-50 px-4 py-3 pr-11 text-sm text-slate-500"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden>
                {initial.emailVerified ? (
                  <CheckIcon className="h-5 w-5 text-emerald-500" />
                ) : (
                  <span className="text-lg">@</span>
                )}
              </span>
            </div>
            {initial.emailVerified ? (
              <p className="mt-1 text-xs text-emerald-600">Verified</p>
            ) : (
              <p className="mt-1 text-xs text-amber-600">Not verified yet</p>
            )}
          </div>

          <div>
            <span className="mb-1.5 block text-sm font-semibold text-slate-700">Full name</span>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="relative">
                <span className="pointer-events-none absolute left-4 top-2 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                  First Name
                </span>
                <input
                  value={givenName}
                  onChange={(e) => setGivenName(e.target.value)}
                  required
                  maxLength={200}
                  className="w-full rounded-xl border-2 border-slate-200 px-4 pb-2.5 pt-6 text-sm font-medium text-slate-900 transition focus:border-pink-500 focus:outline-none focus:ring-4 focus:ring-pink-500/10"
                />
              </div>
              <div className="relative">
                <span className="pointer-events-none absolute left-4 top-2 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                  Last Name
                </span>
                <input
                  value={familyName}
                  onChange={(e) => setFamilyName(e.target.value)}
                  required
                  maxLength={200}
                  className="w-full rounded-xl border-2 border-slate-200 px-4 pb-2.5 pt-6 text-sm font-medium text-slate-900 transition focus:border-pink-500 focus:outline-none focus:ring-4 focus:ring-pink-500/10"
                />
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-2 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                Nickname
              </span>
              <input
                value={nickName}
                onChange={(e) => setNickName(e.target.value)}
                maxLength={200}
                placeholder="—"
                className="w-full rounded-xl border-2 border-slate-200 px-4 pb-2.5 pt-6 text-sm font-medium text-slate-900 transition placeholder:text-slate-300 focus:border-pink-500 focus:outline-none focus:ring-4 focus:ring-pink-500/10"
              />
            </div>
            <div>
              <span className="mb-1.5 block text-sm font-semibold text-slate-700">Language</span>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full rounded-xl border-2 border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-900 transition focus:border-pink-500 focus:outline-none focus:ring-4 focus:ring-pink-500/10"
              >
                {LANGUAGES.map(([code, label]) => (
                  <option key={code} value={code}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <span className="mb-1.5 block text-sm font-semibold text-slate-700">Gender</span>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full rounded-xl border-2 border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-900 transition focus:border-pink-500 focus:outline-none focus:ring-4 focus:ring-pink-500/10"
              >
                {GENDERS.map(([code, label]) => (
                  <option key={code || "unset"} value={code}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {message && (
            <p
              className={
                message.kind === "ok"
                  ? "rounded-xl bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-700"
                  : "rounded-xl bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-700"
              }
              role="status"
            >
              {message.text}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-gradient-to-r from-pink-500 to-fuchsia-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-pink-500/30 transition hover:opacity-90 disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save changes"}
          </button>
        </form>
      </div>

      {/* ---------------- right: profile photo ---------------- */}
      <div>
        <h3 className="text-sm font-semibold text-slate-700">Profile photo</h3>
        <div className="mt-3 flex flex-col items-center gap-4">
          <div className="relative h-36 w-36 overflow-hidden rounded-full ring-4 ring-pink-100">
            {avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={`data:image/jpeg;base64,${avatar}`} alt="Profile" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-amber-400 via-pink-500 to-purple-600 text-3xl font-bold text-white">
                {(givenName[0] ?? familyName[0] ?? "?").toUpperCase()}
              </div>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*" onChange={onPickFile} className="hidden" />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="flex items-center gap-2 rounded-xl border-2 border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-pink-300 hover:text-pink-600 disabled:opacity-50"
          >
            <CameraIcon className="h-4 w-4" />
            {uploading ? "Uploading…" : "Upload new"}
          </button>
          {avatar && (
            <button
              type="button"
              onClick={removeAvatar}
              disabled={uploading}
              className="text-xs font-medium text-slate-400 underline-offset-2 transition hover:text-rose-500 hover:underline"
            >
              Remove photo
            </button>
          )}
        </div>
        <dl className="mt-8 space-y-2 text-xs text-slate-400">
          <div className="flex justify-between gap-2">
            <dt>Account ID</dt>
            <dd className="truncate font-mono">{initial.userId}</dd>
          </div>
          {initial.createdAt && (
            <div className="flex justify-between gap-2">
              <dt>Member since</dt>
              <dd>{new Date(initial.createdAt).toLocaleDateString()}</dd>
            </div>
          )}
          {initial.passwordChanged && (
            <div className="flex justify-between gap-2">
              <dt>Password changed</dt>
              <dd>{new Date(initial.passwordChanged).toLocaleDateString()}</dd>
            </div>
          )}
        </dl>
      </div>
    </div>
  );
}