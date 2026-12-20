"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";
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

const COLLAPSE_KEY = "rightful_sidebar_collapsed";

/** The Rightful R-mark (new logo), inherits currentColor. */
function RMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 1600 1298" className={className} fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M163 0H1013A472 472 0 0 1 1242 884L1600 1298H1425Q1287 1298 1197 1193L777 708H1013A236 236 0 0 0 1249 472A236 236 0 0 0 1013 236H507Q367 236 276 129Z" />
      <path d="M0 354H643Q783 354 874 459L987 590H517L1130 1298H960Q817 1298 726 1193Z" />
    </svg>
  );
}

function UserCard({ user, collapsed }: { user: ShellUser; collapsed: boolean }) {
  return (
    <div
      className={
        collapsed
          ? "flex items-center justify-center"
          : "flex items-center gap-3 rounded-2xl bg-[#f6f6f4] p-3"
      }
    >
      <div
        className={
          collapsed
            ? "h-10 w-10 shrink-0 overflow-hidden rounded-full ring-2 ring-[#13694b]/25"
            : "h-10 w-10 shrink-0 overflow-hidden rounded-full ring-2 ring-[#13694b]/25"
        }
      >
        {user.avatar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={`data:image/jpeg;base64,${user.avatar}`} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#0a0a0a] text-xs font-bold text-white">
            {initials(user.name, user.email)}
          </div>
        )}
      </div>
      {!collapsed && (
        <div className="min-w-0 flex-1">
          <p className="truncate text-[11px] font-medium uppercase tracking-wide text-[#161615]/45">Welcome back,</p>
          <p className="truncate text-sm font-bold text-[#161615]">{user.name || user.email}</p>
        </div>
      )}
    </div>
  );
}

function NavLinks({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="mt-4 flex flex-1 flex-col gap-1">
      {NAV.map((item) => {
        const active = pathname === item.href;
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            title={collapsed ? item.label : undefined}
            aria-label={item.label}
            className={
              collapsed
                ? `flex items-center justify-center rounded-xl py-2.5 transition ${
                    active
                      ? "bg-[#0a0a0a] text-white shadow-[0_2px_8px_rgba(10,10,10,0.25)]"
                      : "text-[#161615]/60 hover:bg-black/[0.04] hover:text-[#161615]"
                  }`
                : `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition ${
                    active
                      ? "bg-[#0a0a0a] font-semibold text-white shadow-[0_2px_8px_rgba(10,10,10,0.25)]"
                      : "font-medium text-[#161615]/60 hover:bg-black/[0.04] hover:text-[#161615]"
                  }`
            }
          >
            <Icon className="h-[18px] w-[18px] shrink-0" />
            {!collapsed && <span className="truncate">{item.label}</span>}
          </Link>
        );
      })}
    </nav>
  );
}

function SignOut({ collapsed }: { collapsed: boolean }) {
  return (
    <form action="/logout" method="post" className={collapsed ? "" : "border-t border-black/[0.06] pt-3"}>
      <button
        type="submit"
        title={collapsed ? "Sign out" : undefined}
        className={
          collapsed
            ? "flex w-full items-center justify-center rounded-xl py-2.5 text-[#161615]/55 transition hover:bg-black/[0.04] hover:text-[#c14b41]"
            : "flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#161615]/55 transition hover:bg-black/[0.04] hover:text-[#c14b41]"
        }
      >
        <LogoutIcon className="h-[18px] w-[18px] shrink-0" />
        {!collapsed && <span>Sign out</span>}
      </button>
    </form>
  );
}

/**
 * Rightful ID account shell — full-viewport layout with a collapsible sidebar
 * on desktop (icon rail when collapsed, persisted in localStorage) and a
 * hamburger drawer on mobile. The main column scrolls independently so long
 * content never breaks the fixed navigation.
 */
export function AccountShell({ user, children }: { user: ShellUser; children: ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Restore the collapsed preference after hydration (client-only).
  useEffect(() => {
    try {
      setCollapsed(window.localStorage.getItem(COLLAPSE_KEY) === "1");
    } catch {
      /* private mode etc. — ignore */
    }
  }, []);
  useEffect(() => {
    try {
      window.localStorage.setItem(COLLAPSE_KEY, collapsed ? "1" : "0");
    } catch {
      /* ignore */
    }
  }, [collapsed]);
  // Close the mobile drawer whenever the route changes.
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <div className="flex h-dvh overflow-hidden bg-[#f6f6f4]">
      {/* soft brand glows */}
      <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-white blur-3xl" />
        <div className="absolute -bottom-40 -left-24 h-96 w-96 rounded-full bg-[#13694b]/[0.07] blur-3xl" />
      </div>

      {/* ---------------- mobile top bar ---------------- */}
      <div className="fixed inset-x-0 top-0 z-40 flex h-14 items-center gap-3 border-b border-black/[0.06] bg-white/90 px-4 backdrop-blur lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open menu"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-black/[0.08] bg-white text-[#161615]/70 transition hover:bg-[#f6f6f4]"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <Link href="/account" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-[#0a0a0a]">
            <RMark className="h-4 w-5 text-white" />
          </span>
          <span className="text-[15px] font-bold tracking-tight text-[#161615]">
            Rightful <span className="text-[#13694b]">ID</span>
          </span>
        </Link>
      </div>

      {/* ---------------- mobile drawer ---------------- */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/35 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
            aria-hidden
          />
          <aside className="absolute left-0 top-0 flex h-full w-[280px] flex-col border-r border-black/[0.08] bg-white p-5 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <Link href="/account" className="flex items-center gap-2.5" onClick={() => setMobileOpen(false)}>
                <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-[#0a0a0a]">
                  <RMark className="h-4 w-5 text-white" />
                </span>
                <span className="text-[15px] font-bold tracking-tight text-[#161615]">
                  Rightful <span className="text-[#13694b]">ID</span>
                </span>
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-black/[0.08] text-[#161615]/60 transition hover:bg-[#f6f6f4]"
              >
                <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" style={{ height: "1.125rem", width: "1.125rem" }} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
            <UserCard user={user} collapsed={false} />
            <NavLinks collapsed={false} onNavigate={() => setMobileOpen(false)} />
            <SignOut collapsed={false} />
          </aside>
        </div>
      )}

      {/* ---------------- desktop sidebar ---------------- */}
      <aside
        className={
          "relative z-10 hidden shrink-0 flex-col border-r border-black/[0.06] bg-white/70 p-4 backdrop-blur transition-[width] duration-300 lg:flex " +
          (collapsed ? "w-[84px] items-stretch" : "w-[264px]")
        }
      >
        {/* brand + collapse toggle */}
        <div className={"mb-5 flex items-center gap-2 " + (collapsed ? "flex-col" : "justify-between")}>
          <Link href="/account" className={"flex items-center gap-2.5 " + (collapsed ? "flex-col gap-1.5" : "")} title="Rightful ID">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-[#0a0a0a]">
              <RMark className="h-4 w-5 text-white" />
            </span>
            {!collapsed && (
              <span className="text-[15px] font-bold tracking-tight text-[#161615]">
                Rightful <span className="text-[#13694b]">ID</span>
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={
              "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-black/[0.08] bg-white text-[#161615]/55 transition hover:bg-[#f6f6f4] hover:text-[#161615] " +
              (collapsed ? "" : "")
            }
          >
            <svg
              viewBox="0 0 24 24"
              className={"h-4 w-4 transition-transform duration-300 " + (collapsed ? "rotate-180" : "")}
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>
        </div>

        <UserCard user={user} collapsed={collapsed} />
        <NavLinks collapsed={collapsed} />
        <div className={collapsed ? "mt-4" : ""}>
          <SignOut collapsed={collapsed} />
        </div>
      </aside>

      {/* ---------------- main (independently scrollable) ---------------- */}
      <main className="relative z-0 flex-1 overflow-y-auto pt-14 lg:pt-0">
        <div className="mx-auto w-full max-w-[1440px] p-4 md:p-6 lg:p-8">{children}</div>
      </main>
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