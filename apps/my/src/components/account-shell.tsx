"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";
import { RMark } from "./brand";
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

function UserCard({ user, collapsed }: { user: ShellUser; collapsed: boolean }) {
  return (
    <div
      className={
        collapsed
          ? "flex items-center justify-center"
          : "flex items-center gap-3 rounded-lg bg-muted p-3"
      }
    >
      <div
        className={
          collapsed
            ? "h-10 w-10 shrink-0 overflow-hidden rounded-full ring-2 ring-accent/25"
            : "h-10 w-10 shrink-0 overflow-hidden rounded-full ring-2 ring-accent/25"
        }
      >
        {user.avatar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={`data:image/jpeg;base64,${user.avatar}`} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-inverted text-xs font-semibold text-on-inverted">
            {initials(user.name, user.email)}
          </div>
        )}
      </div>
      {!collapsed && (
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-medium uppercase tracking-wide text-fg-muted">Welcome back,</p>
          <p className="truncate text-sm font-semibold text-fg">{user.name || user.email}</p>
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
            aria-label={collapsed ? item.label : undefined}
            aria-current={active ? "page" : undefined}
            className={
              collapsed
                ? `flex items-center justify-center rounded-lg py-2.5 transition ${
                    active
                      ? "bg-inverted text-on-inverted"
                      : "text-fg-muted hover:bg-hover hover:text-fg"
                  }`
                : `flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition ${
                    active
                      ? "bg-inverted font-semibold text-on-inverted"
                      : "font-medium text-fg-muted hover:bg-hover hover:text-fg"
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
    <form action="/logout" method="post" className={collapsed ? "" : "border-t border-line pt-3"}>
      <button
        type="submit"
        title={collapsed ? "Sign out" : undefined}
        aria-label={collapsed ? "Sign out" : undefined}
        className={
          collapsed
            ? "flex w-full items-center justify-center rounded-lg py-2.5 text-fg-muted transition hover:bg-hover hover:text-danger-fg"
            : "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-fg-muted transition hover:bg-hover hover:text-danger-fg"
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
  // Close the mobile drawer with Escape.
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);
  // Close the mobile drawer whenever the route changes.
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <div className="flex h-dvh overflow-hidden bg-canvas">
      <a
        href="#main"
        className="sr-only z-[60] rounded-lg bg-surface px-3 py-2 text-sm font-semibold text-fg focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        Skip to content
      </a>
      {/* soft brand glows */}
      <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute -bottom-40 -left-24 h-96 w-96 rounded-full bg-accent-muted opacity-60 blur-3xl" />
      </div>

      {/* ---------------- mobile top bar ---------------- */}
      <div className="fixed inset-x-0 top-0 z-40 flex h-14 items-center gap-3 border-b border-line bg-surface/90 px-4 backdrop-blur lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open menu"
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-surface text-fg-muted transition hover:bg-hover"
          aria-expanded={mobileOpen}
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <Link href="/account" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-inverted">
            <RMark className="h-4 w-5 text-on-inverted" />
          </span>
          <span className="text-[15px] font-semibold tracking-tight text-fg">
            Rightful <span className="text-accent-fg">ID</span>
          </span>
        </Link>
      </div>

      {/* ---------------- mobile drawer ---------------- */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div
            className="absolute inset-0 bg-overlay backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
            aria-hidden
          />
          <aside className="absolute left-0 top-0 flex h-full w-[280px] flex-col border-r border-line bg-surface p-5 shadow-low">
            <div className="mb-5 flex items-center justify-between">
              <Link href="/account" className="flex items-center gap-2.5" onClick={() => setMobileOpen(false)}>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-inverted">
                  <RMark className="h-4 w-5 text-on-inverted" />
                </span>
                <span className="text-[15px] font-semibold tracking-tight text-fg">
                  Rightful <span className="text-accent-fg">ID</span>
                </span>
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-fg-muted transition hover:bg-hover"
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
          "relative z-10 hidden shrink-0 flex-col border-r border-line bg-surface/70 p-4 backdrop-blur transition-[width] duration-300 lg:flex " +
          (collapsed ? "w-[84px] items-stretch" : "w-[264px]")
        }
      >
        {/* brand + collapse toggle */}
        <div className={"mb-5 flex items-center gap-2 " + (collapsed ? "flex-col" : "justify-between")}>
          <Link href="/account" className={"flex items-center gap-2.5 " + (collapsed ? "flex-col gap-1.5" : "")} title="Rightful ID">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-inverted">
              <RMark className="h-4 w-5 text-on-inverted" />
            </span>
            {!collapsed && (
              <span className="text-[15px] font-semibold tracking-tight text-fg">
                Rightful <span className="text-accent-fg">ID</span>
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={
              "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-fg-muted transition hover:bg-hover hover:text-fg " +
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
      <main id="main" className="relative z-0 flex-1 overflow-y-auto pt-14 lg:pt-0">
        <div className="mx-auto w-full max-w-5xl px-4 py-6 md:px-8 md:py-8 lg:py-10">{children}</div>
      </main>
    </div>
  );
}

/** Page header: title, optional one-line description and actions. */
export function PanelHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  /** @deprecated kept for older call sites; navigation lives in the sidebar. */
  backHref?: string;
}) {
  return (
    <header className="mb-6 flex flex-wrap items-end gap-3 border-b border-line pb-5 md:mb-8">
      <div className="min-w-0 flex-1">
        <h1 className="text-xl font-semibold tracking-tight text-fg md:text-2xl">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-sm text-fg-muted">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </header>
  );
}
