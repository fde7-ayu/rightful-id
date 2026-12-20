"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode, useEffect, useRef, useState } from "react";
import { RMark } from "./brand";
import { ToastProvider } from "./feedback";
import { ThemeSwitcher } from "./theme-switcher";
import {
  ActivityIcon,
  GridIcon,
  LinkIcon,
  LogoutIcon,
  MenuIcon,
  PanelLeftIcon,
  ShieldIcon,
  UserIcon,
  XIcon,
} from "./icons";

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

type NavItem = { href: string; label: string; icon: (p: { className?: string }) => ReactNode };

const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: "Account",
    items: [
      { href: "/account", label: "Profile", icon: UserIcon },
      { href: "/account/security", label: "Security", icon: ShieldIcon },
      { href: "/account/connections", label: "Connections", icon: LinkIcon },
      { href: "/account/activity", label: "Activity", icon: ActivityIcon },
    ],
  },
  {
    label: "Workspace",
    items: [{ href: "/account/access", label: "Access & apps", icon: GridIcon }],
  },
];

const COLLAPSE_KEY = "rightful_sidebar_collapsed";

/* ------------------------------------------------------------------ */
/* Pieces                                                              */
/* ------------------------------------------------------------------ */

export function Avatar({ user, size = 32 }: { user: ShellUser; size?: number }) {
  return (
    <span
      className="flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent-muted text-accent-fg ring-1 ring-line"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }}
    >
      {user.avatar ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`data:image/jpeg;base64,${user.avatar}`} alt="" className="h-full w-full object-cover" />
      ) : (
        <span className="font-semibold">{initials(user.name, user.email)}</span>
      )}
    </span>
  );
}

/** Brand lock-up: the R mark straight on the surface (never on a tile). */
function Brand({ collapsed = false }: { collapsed?: boolean }) {
  return (
    <Link
      href="/account"
      className="flex min-w-0 items-center gap-2.5 rounded-lg"
      title="Rightful ID"
      aria-label="Rightful ID home"
    >
      <RMark className="h-[18px] w-[22px] shrink-0 text-fg" />
      {!collapsed && (
        <span className="min-w-0">
          <span className="block truncate text-[15px] font-semibold leading-5 tracking-tight text-fg">
            Rightful <span className="text-accent-fg">ID</span>
          </span>
          <span className="block truncate text-[11px] leading-4 text-fg-muted">My account</span>
        </span>
      )}
    </Link>
  );
}

function NavLinks({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Account" className="flex flex-col gap-5">
      {NAV_GROUPS.map((group) => (
        <div key={group.label}>
          {collapsed ? (
            <div aria-hidden className="mx-auto mb-2 h-px w-6 bg-line" />
          ) : (
            <p className="mb-1.5 px-2.5 text-[11px] font-medium uppercase tracking-[0.08em] text-fg-subtle">
              {group.label}
            </p>
          )}
          <ul className="flex flex-col gap-0.5">
            {group.items.map((item) => {
              const active = pathname === item.href;
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    title={collapsed ? item.label : undefined}
                    aria-label={collapsed ? item.label : undefined}
                    aria-current={active ? "page" : undefined}
                    className={`flex h-9 items-center gap-2.5 rounded-lg text-sm transition-colors ${
                      collapsed ? "justify-center" : "px-2.5"
                    } ${
                      active
                        ? "bg-frame font-medium text-fg shadow-low ring-1 ring-line"
                        : "font-normal text-fg-muted hover:bg-hover hover:text-fg"
                    }`}
                  >
                    <Icon className={`h-[18px] w-[18px] shrink-0 ${active ? "text-accent-fg" : ""}`} />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function SidebarFooter({ user, collapsed }: { user: ShellUser; collapsed: boolean }) {
  return (
    <div className="mt-auto flex flex-col gap-3">
      {/* Theme: system, light, dark or AMOLED black (saved for all Rightful ID apps). */}
      {collapsed ? (
        <ThemeSwitcher orientation="vertical" className="mx-auto" />
      ) : (
        <div className="flex items-center justify-between gap-2 pl-2.5">
          <span className="text-xs font-medium text-fg-muted">Theme</span>
          <ThemeSwitcher />
        </div>
      )}
      <div className="flex flex-col gap-1 border-t border-line pt-3">
        {collapsed ? (
          <div className="flex justify-center py-1" title={user.name || user.email}>
            <Avatar user={user} size={30} />
          </div>
        ) : (
          <div className="flex min-w-0 items-center gap-2.5 rounded-lg px-2 py-1.5">
            <Avatar user={user} size={32} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium text-fg">{user.name || "Your account"}</p>
              <p className="truncate text-xs text-fg-muted">{user.email}</p>
            </div>
          </div>
        )}
        <form action="/logout" method="post">
          <button
            type="submit"
            title={collapsed ? "Sign out" : undefined}
            aria-label={collapsed ? "Sign out" : undefined}
            className={`flex h-9 w-full items-center gap-2.5 rounded-lg text-sm text-fg-muted transition-colors hover:bg-danger-muted hover:text-danger-fg ${
              collapsed ? "justify-center" : "px-2.5"
            }`}
          >
            <LogoutIcon className="h-[18px] w-[18px] shrink-0" />
            {!collapsed && <span>Sign out</span>}
          </button>
        </form>
      </div>
    </div>
  );
}

/** Avatar in the mobile top bar; opens a small account menu. */
function UserMenu({ user }: { user: ShellUser }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const itemCls =
    "flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-sm text-fg transition-colors hover:bg-hover";

  return (
    <div ref={wrap} className="relative">
      <button
        ref={button}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        className="flex items-center gap-2.5 rounded-full p-1 transition-colors hover:bg-hover md:rounded-xl md:pr-2.5"
      >
        <Avatar user={user} size={32} />
        <span className="hidden min-w-0 text-left md:block">
          <span className="block max-w-[200px] truncate text-[13px] font-medium leading-4 text-fg">
            {user.name || "Your account"}
          </span>
          <span className="block max-w-[200px] truncate text-xs leading-4 text-fg-muted">{user.email}</span>
        </span>
      </button>
      {open && (
        <div
          role="menu"
          aria-label="Account menu"
          className="rid-toast absolute right-0 top-full z-40 mt-2 w-64 max-w-[calc(100vw-2rem)] rounded-xl border border-line bg-popover p-1.5 shadow-med"
        >
          <div className="flex items-center gap-2.5 border-b border-line px-2.5 pb-3 pt-1.5">
            <Avatar user={user} size={36} />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-fg">{user.name || "Your account"}</p>
              <p className="truncate text-xs text-fg-muted">{user.email}</p>
            </div>
          </div>
          <div className="pt-1.5">
            <Link href="/account" role="menuitem" className={itemCls}>
              <UserIcon className="h-4 w-4 text-fg-muted" /> Profile
            </Link>
            <Link href="/account/security" role="menuitem" className={itemCls}>
              <ShieldIcon className="h-4 w-4 text-fg-muted" /> Security
            </Link>
            <form action="/logout" method="post">
              <button type="submit" role="menuitem" className={`${itemCls} !text-danger-fg hover:!bg-danger-muted`}>
                <LogoutIcon className="h-4 w-4" /> Sign out
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Shell                                                               */
/* ------------------------------------------------------------------ */

/**
 * Rightful ID account shell, after the reference look: the sidebar sits on the
 * soft canvas (244px, collapsible to a 72px icon rail, remembered in
 * localStorage) and the page lives in one framed, rounded panel next to it.
 * The theme switcher sits at the bottom of the sidebar above the user block.
 * On small screens a top bar holds the menu button (sidebar as a drawer, with
 * the same theme switcher), the brand and the account menu.
 */
export function AccountShell({ user, children }: { user: ShellUser; children: ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const drawerRef = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);

  // Restore the collapsed preference after hydration (client-only).
  useEffect(() => {
    try {
      setCollapsed(window.localStorage.getItem(COLLAPSE_KEY) === "1");
    } catch {
      /* private mode etc. — ignore */
    }
  }, []);
  function toggleCollapsed() {
    const next = !collapsed;
    setCollapsed(next);
    try {
      window.localStorage.setItem(COLLAPSE_KEY, next ? "1" : "0");
    } catch {
      /* ignore */
    }
  }
  // Drawer: Escape closes, focus moves in on open and back on close.
  useEffect(() => {
    if (!mobileOpen) return;
    drawerRef.current?.querySelector<HTMLElement>("a, button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    const opener = menuButton.current;
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      opener?.focus();
    };
  }, [mobileOpen]);
  // Close the drawer whenever the route changes.
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <ToastProvider>
      <div className="flex h-dvh overflow-hidden bg-canvas">
        <a
          href="#main"
          className="sr-only z-[80] rounded-lg bg-surface px-3 py-2 text-sm font-medium text-fg shadow-med focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
        >
          Skip to content
        </a>

        {/* ---------------- mobile drawer ---------------- */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
            <div className="absolute inset-0 bg-overlay backdrop-blur-[2px]" onClick={() => setMobileOpen(false)} aria-hidden />
            <aside
              ref={drawerRef}
              className="rid-toast absolute inset-y-0 left-0 flex w-[min(288px,86vw)] flex-col gap-6 overflow-y-auto border-r border-line bg-frame p-4 shadow-high"
            >
              <div className="flex items-center justify-between gap-2 px-1.5 pt-1">
                <Brand />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-fg-muted transition-colors hover:bg-hover hover:text-fg"
                >
                  <XIcon className="h-[18px] w-[18px]" />
                </button>
              </div>
              <NavLinks collapsed={false} onNavigate={() => setMobileOpen(false)} />
              <SidebarFooter user={user} collapsed={false} />
            </aside>
          </div>
        )}

        {/* ---------------- desktop sidebar (on the canvas) ---------------- */}
        <aside
          aria-label="Sidebar"
          className={`hidden shrink-0 flex-col gap-6 py-5 transition-[width] duration-300 lg:flex ${
            collapsed ? "w-[72px] px-3" : "w-[244px] px-3"
          }`}
        >
          <div className={`flex items-center gap-2 pt-0.5 ${collapsed ? "flex-col" : "justify-between pl-2"}`}>
            <Brand collapsed={collapsed} />
            <button
              type="button"
              onClick={toggleCollapsed}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-fg-subtle transition-colors hover:bg-hover hover:text-fg"
            >
              <PanelLeftIcon className="h-4 w-4" />
            </button>
          </div>
          <div className="rid-scroll -mx-1 flex-1 overflow-y-auto px-1">
            <NavLinks collapsed={collapsed} />
          </div>
          <SidebarFooter user={user} collapsed={collapsed} />
        </aside>

        {/* ---------------- framed panel ---------------- */}
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-frame lg:my-2 lg:mr-2 lg:rounded-2xl lg:border lg:border-line lg:shadow-low">
          {/* mobile and tablet top bar */}
          <header className="flex h-14 shrink-0 items-center gap-3 border-b border-line px-4 md:h-16 md:px-6 lg:hidden">
            <button
              ref={menuButton}
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              aria-expanded={mobileOpen}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line text-fg-muted transition-colors hover:bg-hover hover:text-fg"
            >
              <MenuIcon className="h-[18px] w-[18px]" />
            </button>
            <div className="min-w-0">
              <Brand />
            </div>
            <div className="ml-auto">
              <UserMenu user={user} />
            </div>
          </header>

          <main id="main" tabIndex={-1} className="rid-scroll relative flex-1 overflow-y-auto focus:outline-none">
            <div className="mx-auto w-full max-w-[1040px] px-4 py-6 sm:px-6 md:py-8 lg:px-10 lg:py-9">{children}</div>
          </main>
        </div>
      </div>
    </ToastProvider>
  );
}
