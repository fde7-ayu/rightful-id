"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ActivityIcon, KeyIcon, LinkIcon, LogoutIcon, ShieldIcon, UserIcon } from "./icons";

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

/** Rightful ID account shell — MC²-UI-inspired light design: soft neutral
 *  canvas, white hairline cards, pill nav with an ink active state and the
 *  Rightful green accent. */
export function AccountShell({ user, children }: { user: ShellUser; children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-dvh bg-[#f6f6f4]">
      {/* soft brand glows, MC² style */}
      <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-white blur-3xl" />
        <div className="absolute -bottom-40 -left-24 h-96 w-96 rounded-full bg-[#13694b]/[0.07] blur-3xl" />
      </div>

      <div className="relative mx-auto flex min-h-dvh max-w-[1200px] flex-col gap-4 p-4 md:flex-row md:gap-5 md:p-6">
        {/* ---------------- sidebar card ---------------- */}
        <aside className="flex w-full shrink-0 flex-col rounded-[24px] border border-black/[0.08] bg-white p-4 shadow-[0_1px_2px_rgba(22,22,21,0.05),0_12px_32px_-16px_rgba(22,22,21,0.14)] md:w-[260px] md:p-5">
          {/* brand */}
          <Link href="/account" className="mb-5 flex items-center gap-2.5 px-1">
            <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-[#0a0a0a]">
              <svg viewBox="0 0 48 48" className="h-4.5 w-4.5 text-white" fill="none" aria-hidden="true" style={{ height: "1.125rem", width: "1.125rem" }}>
                <rect x="2.5" y="2.5" width="43" height="43" rx="12" stroke="currentColor" strokeWidth="4" />
                <circle cx="24" cy="18.5" r="6.5" fill="currentColor" />
                <path d="M20.9 23.5 L18.2 37.5 L29.8 37.5 L27.1 23.5 Z" fill="currentColor" />
              </svg>
            </span>
            <span className="text-[15px] font-bold tracking-tight text-[#161615]">
              Rightful <span className="text-[#13694b]">ID</span>
            </span>
          </Link>

          {/* user card */}
          <div className="flex items-center gap-3 rounded-2xl bg-[#f6f6f4] p-3">
            <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full ring-2 ring-[#13694b]/25">
              {user.avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={`data:image/jpeg;base64,${user.avatar}`} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[#0a0a0a] text-xs font-bold text-white">
                  {initials(user.name, user.email)}
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[11px] font-medium uppercase tracking-wide text-[#161615]/45">Welcome back,</p>
              <p className="truncate text-sm font-bold text-[#161615]">{user.name || user.email}</p>
            </div>
          </div>

          {/* nav */}
          <nav className="mt-4 flex flex-1 flex-col gap-1">
            {NAV.map((item) => {
              const active = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={
                    active
                      ? "flex items-center gap-3 rounded-xl bg-[#0a0a0a] px-3.5 py-2.5 text-sm font-semibold text-white shadow-[0_2px_8px_rgba(10,10,10,0.25)]"
                      : "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#161615]/60 transition hover:bg-black/[0.04] hover:text-[#161615]"
                  }
                >
                  <Icon className="h-[18px] w-[18px]" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <form action="/logout" method="post" className="mt-4 border-t border-black/[0.06] pt-3">
            <button
              type="submit"
              className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#161615]/55 transition hover:bg-black/[0.04] hover:text-[#c14b41]"
            >
              <LogoutIcon className="h-[18px] w-[18px]" />
              Sign out
            </button>
          </form>
        </aside>

        {/* ---------------- main card ---------------- */}
        <main className="flex-1 rounded-[24px] border border-black/[0.08] bg-white p-5 shadow-[0_1px_2px_rgba(22,22,21,0.05),0_12px_32px_-16px_rgba(22,22,21,0.14)] md:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}

/** Shared panel header: back button + title + bell (MC² style). */
export function PanelHeader({ title, backHref = "/account" }: { title: string; backHref?: string }) {
  return (
    <div className="mb-7 flex items-center gap-3">
      <Link
        href={backHref}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-black/[0.08] bg-white text-[#161615]/60 transition hover:bg-[#f6f6f4] hover:text-[#161615]"
        aria-label="Back"
      >
        <svg className="h-4.5 w-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ height: "1.125rem", width: "1.125rem" }}>
          <path d="m12 19-7-7 7-7" />
          <path d="M19 12H5" />
        </svg>
      </Link>
      <h1 className="text-xl font-bold tracking-tight text-[#161615] md:text-2xl">{title}</h1>
      <button
        type="button"
        className="ml-auto flex h-10 w-10 items-center justify-center rounded-full border border-black/[0.08] bg-white text-[#161615]/50 transition hover:bg-[#f6f6f4] hover:text-[#161615]"
        aria-label="Notifications"
      >
        <svg className="h-4.5 w-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ height: "1.125rem", width: "1.125rem" }}>
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
          <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        </svg>
      </button>
    </div>
  );
}