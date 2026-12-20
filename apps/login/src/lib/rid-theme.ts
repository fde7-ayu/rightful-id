/**
 * Rightful ID fork: the theme contract shared by every Rightful ID app
 * (sign-in, My Account, console). Keep it identical across the three apps.
 *
 * - Modes: system | light | dark | amoled.
 * - The user's choice lives in the cookie `rid_theme` (Path=/, one year,
 *   SameSite=Lax, Secure on https, Domain=.rightfulstack.com on that domain
 *   so every app sees it) and in localStorage `rid_theme` as a fallback.
 *   Read order: cookie, localStorage `rid_theme`, the app's old key
 *   (`cp-theme` here), then "system".
 * - On <html>: class `dark` for dark and amoled (and system when the OS
 *   prefers dark), class `amoled` for amoled, data-theme = light|dark|amoled.
 *
 * This file has no browser access at import time, so the server layout can
 * import RID_THEME_INIT_SCRIPT from it.
 */

export type RidThemeMode = "system" | "light" | "dark" | "amoled";
export type RidResolvedTheme = "light" | "dark" | "amoled";

export const RID_THEME_KEY = "rid_theme";
/** The key this app used before the shared contract (next-themes storageKey). */
export const RID_THEME_LEGACY_KEY = "cp-theme";
export const RID_THEME_MODES: readonly RidThemeMode[] = ["system", "light", "dark", "amoled"];
export const RID_RESOLVED_THEMES: readonly RidResolvedTheme[] = ["light", "dark", "amoled"];
const RID_THEME_COOKIE_DOMAIN = "rightfulstack.com";
const ONE_YEAR_SECONDS = 31536000;

export function isRidThemeMode(value: unknown): value is RidThemeMode {
  return typeof value === "string" && (RID_THEME_MODES as readonly string[]).includes(value);
}

export function resolveRidTheme(mode: RidThemeMode, prefersDark: boolean): RidResolvedTheme {
  if (mode === "system") return prefersDark ? "dark" : "light";
  return mode;
}

export function systemPrefersDark(): boolean {
  return typeof window !== "undefined" && !!window.matchMedia?.("(prefers-color-scheme: dark)").matches;
}

export function readRidThemeCookie(): RidThemeMode | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(/(?:^|;\s*)rid_theme=([^;]*)/);
  if (!match) return null;
  let value = match[1];
  try {
    value = decodeURIComponent(value);
  } catch {
    /* keep the raw value */
  }
  return isRidThemeMode(value) ? value : null;
}

/** Cookie first, then localStorage `rid_theme`, then the old `cp-theme`, then "system". */
export function readStoredRidTheme(): RidThemeMode {
  const fromCookie = readRidThemeCookie();
  if (fromCookie) return fromCookie;
  try {
    const stored = window.localStorage.getItem(RID_THEME_KEY);
    if (isRidThemeMode(stored)) return stored;
    const legacy = window.localStorage.getItem(RID_THEME_LEGACY_KEY);
    if (isRidThemeMode(legacy)) return legacy;
  } catch {
    /* localStorage unavailable (e.g. private mode) */
  }
  return "system";
}

/**
 * Writes the shared cookie. Called only when the user picks a mode, never
 * for an org-forced theme, so a forced theme never spreads to the other apps.
 */
export function writeRidThemeCookie(mode: RidThemeMode): void {
  if (typeof document === "undefined") return;
  const host = window.location.hostname;
  const parts = [`${RID_THEME_KEY}=${mode}`, "Path=/", `Max-Age=${ONE_YEAR_SECONDS}`, "SameSite=Lax"];
  if (window.location.protocol === "https:") parts.push("Secure");
  // Exact domain or a subdomain of it (a look-alike host such as
  // "xrightfulstack.com" stays host-only; the browser would reject it anyway).
  if (host === RID_THEME_COOKIE_DOMAIN || host.endsWith(`.${RID_THEME_COOKIE_DOMAIN}`)) {
    parts.push(`Domain=.${RID_THEME_COOKIE_DOMAIN}`);
  }
  document.cookie = parts.join("; ");
}

/** Puts a resolved theme on <html>: classes, data-theme and color-scheme. */
export function applyRidTheme(resolved: RidResolvedTheme): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.classList.toggle("dark", resolved !== "light");
  root.classList.toggle("amoled", resolved === "amoled");
  root.classList.remove("light");
  if (root.getAttribute("data-theme") !== resolved) root.setAttribute("data-theme", resolved);
  root.style.colorScheme = resolved === "light" ? "light" : "dark";
}

/**
 * Runs in <head> before the first paint (no flash). It also copies the
 * cookie's mode into localStorage `rid_theme`, which next-themes reads, so
 * next-themes starts from the same mode. Plain ES5, no dependencies.
 */
export const RID_THEME_INIT_SCRIPT = `(function(){try{
var K=${JSON.stringify(RID_THEME_KEY)},L=${JSON.stringify(RID_THEME_LEGACY_KEY)},M=${JSON.stringify(RID_THEME_MODES)};
function ok(v){return typeof v==="string"&&M.indexOf(v)>-1}
var m=null,ls=null,c=document.cookie.match(/(?:^|;\\s*)rid_theme=([^;]*)/);
if(c){var cv=c[1];try{cv=decodeURIComponent(cv)}catch(e){}if(ok(cv))m=cv}
try{ls=window.localStorage}catch(e){}
if(!m&&ls){try{var s=ls.getItem(K);if(ok(s))m=s;else{s=ls.getItem(L);if(ok(s))m=s}}catch(e){}}
if(!m)m="system";
if(ls){try{if(ls.getItem(K)!==m)ls.setItem(K,m)}catch(e){}}
var r=m;if(m==="system")r=(window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches)?"dark":"light";
var d=document.documentElement;
d.classList.remove("light");
if(r==="light"){d.classList.remove("dark","amoled")}else{d.classList.add("dark");if(r==="amoled")d.classList.add("amoled");else d.classList.remove("amoled")}
d.setAttribute("data-theme",r);d.style.colorScheme=r==="light"?"light":"dark";
}catch(e){}})();`;
