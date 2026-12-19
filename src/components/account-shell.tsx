"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ActivityIcon, GearIcon, KeyIcon, LinkIcon, LogoutIcon, ShieldIcon, UserIcon } from "./icons";

export interface ShellUser {
  name: string;
  email: string;
  avatar?: string | null; // base64 jpeg
}

function initials(name: string, email: string): string {
  const source = name.trim() || email.split("@")[0] || "?";
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return source.slice(0, 2).toUpperCase();
}

const NAV = [
  { href: "/account", label: "Profile", icon: UserIcon },
  { href: "/account/security", label: "Security", icon: ShieldIcon },
  { href: "/account/access", label: "Access & Roles", icon: KeyIcon },
  { href: "/account/connections", label: "Connections", icon: LinkIcon },
  { href: "/account/activity", label: "Activity", icon: ActivityIcon },
];

/** Craft Science style account shell: warm gradient backdrop, frosted-glass
 *  sidebar with the user card, and a white rounded main panel. */
export function AccountShell({ user, children }: { user: ShellUser; children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#e8834a]">
      {/* layered gradient backdrop */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(90rem 60rem at 12% -5%, rgba(255,196,92,0.95), transparent 55%)," +
            "radial-gradient(80rem 55rem at 55% 30%, rgba(244,63,142,0.85), transparent 60%)," +
            "radial-gradient(90rem 70rem at 95% 95%, rgba(124,45,214,0.9), transparent 55%)," +
            "radial-gradient(50rem 35rem at 45% 0%, rgba(255,255,255,0.35), transparent 60%)," +
            "linear-gradient(160deg, #f5a04c 0%, #ef5d8f 45%, #a63ad0 100%)",
        }}
      />
      <div className="relative mx-auto flex min-h-screen max-w-[1440px] flex-col gap-5 p-4 md:flex-row md:gap-6 md:p-6">
        {/* ---------------- sidebar ---------------- */}
        <aside className="flex w-full shrink-0 flex-col rounded-[2rem] border border-white/25 bg-white/15 p-5 shadow-2xl shadow-black/10 backdrop-blur-2xl md:w-[290px] md:p-6">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full ring-2 ring-white/40">
              {user.avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={`data:image/jpeg;base64,${user.avatar}`} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-fuchsia-500 to-purple-600 text-sm font-bold text-white">
                  {initials(user.name, user.email)}
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs text-white/70">Welcome back,</p>
              <p className="truncate text-lg font-bold text-white">{user.name || user.email}</p>
            </div>
            <button
              type="button"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/25 text-white transition hover:bg-white/35"
              aria-label="Settings"
            >
              <GearIcon className="h-5 w-5" />
            </button>
          </div>

          <nav className="mt-8 flex flex-1 flex-col gap-1.5">
            {NAV.map((item) => {
              const active = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={
                    active
                      ? "flex items-center gap-3 rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-slate-900 shadow-lg shadow-black/10"
                      : "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-white/85 transition hover:bg-white/15 hover:text-white"
                  }
                >
                  <Icon className="h-5 w-5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <form action="/logout" method="post" className="mt-6">
            <button
              type="submit"
              className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-white/75 transition hover:bg-white/15 hover:text-white"
            >
              <LogoutIcon className="h-5 w-5" />
              Sign out
            </button>
          </form>
        </aside>

        {/* ---------------- main panel ---------------- */}
        <main className="flex-1 rounded-[2rem] bg-white/95 p-6 shadow-2xl shadow-black/20 backdrop-blur-xl md:p-9">
          {children}
        </main>
      </div>
    </div>
  );
}

/** Shared panel header: back button + title + bell. */
export function PanelHeader({ title, backHref = "/account" }: { title: string; backHref?: string }) {
  return (
    <div className="mb-8 flex items-center gap-4">
      <Link
        href={backHref}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-slate-200"
        aria-label="Back"
      >
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m12 19-7-7 7-7" />
          <path d="M19 12H5" />
        </svg>
      </Link>
      <h1 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">{title}</h1>
      <button
        type="button"
        className="ml-auto flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-50"
        aria-label="Notifications"
      >
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
          <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        </svg>
      </button>
    </div>
  );
}