/**
 * Theme preference shared by the three Rightful ID apps (login, console,
 * My Account). The contract is the same everywhere:
 *
 * - Modes: system | light | dark | amoled.
 * - Stored in the cookie `rid_theme` (Path=/, one year, SameSite=Lax, Secure on
 *   https, Domain=.rightfulstack.com on that domain so every app shares it)
 *   and in localStorage `rid_theme` as a fallback. Read order: cookie, then
 *   localStorage, then "system".
 * - Applied on <html>: class `dark` for dark and amoled (or system + OS dark),
 *   class `amoled` for amoled only, and data-theme = light | dark | amoled.
 *
 * THEME_SCRIPT runs inline in <head> before first paint (no flash) and keeps
 * following the OS setting while the mode is "system". The functions below do
 * the same work from React (the theme switcher). Display preference only:
 * nothing here is sent to the server's APIs.
 */

export type ThemeMode = "system" | "light" | "dark" | "amoled";
export type ResolvedTheme = "light" | "dark" | "amoled";

export const THEME_MODES: readonly ThemeMode[] = ["system", "light", "dark", "amoled"];
export const THEME_KEY = "rid_theme";
const SHARED_DOMAIN = "rightfulstack.com";
const ONE_YEAR = 31536000;

export function isThemeMode(value: unknown): value is ThemeMode {
  return typeof value === "string" && (THEME_MODES as readonly string[]).includes(value);
}

function readCookie(): string | null {
  try {
    for (const part of document.cookie.split(";")) {
      const p = part.trim();
      if (p.startsWith(`${THEME_KEY}=`)) return decodeURIComponent(p.slice(THEME_KEY.length + 1));
    }
  } catch {
    /* cookies blocked */
  }
  return null;
}

/** The stored mode: cookie first, then localStorage, default "system". */
export function readThemeMode(): ThemeMode {
  const fromCookie = readCookie();
  if (isThemeMode(fromCookie)) return fromCookie;
  try {
    const fromStorage = window.localStorage.getItem(THEME_KEY);
    if (isThemeMode(fromStorage)) return fromStorage;
  } catch {
    /* private mode */
  }
  return "system";
}

function prefersDark(): boolean {
  try {
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  } catch {
    return false;
  }
}

export function resolveTheme(mode: ThemeMode): ResolvedTheme {
  if (mode === "system") return prefersDark() ? "dark" : "light";
  return mode;
}

/** Put the resolved theme on <html> (classes and data-theme). */
export function applyThemeMode(mode: ThemeMode): void {
  const resolved = resolveTheme(mode);
  const root = document.documentElement;
  root.classList.toggle("dark", resolved !== "light");
  root.classList.toggle("amoled", resolved === "amoled");
  root.setAttribute("data-theme", resolved);
}

/** Remember the mode in the shared cookie and in localStorage. */
export function saveThemeMode(mode: ThemeMode): void {
  const host = window.location.hostname;
  const shared = host === SHARED_DOMAIN || host.endsWith(`.${SHARED_DOMAIN}`);
  const parts = [`${THEME_KEY}=${encodeURIComponent(mode)}`, "Path=/", `Max-Age=${ONE_YEAR}`, "SameSite=Lax"];
  if (window.location.protocol === "https:") parts.push("Secure");
  if (shared) parts.push(`Domain=.${SHARED_DOMAIN}`);
  try {
    document.cookie = parts.join("; ");
  } catch {
    /* cookies blocked */
  }
  try {
    window.localStorage.setItem(THEME_KEY, mode);
  } catch {
    /* private mode */
  }
}

/**
 * Inline, dependency-free copy of readThemeMode + applyThemeMode for <head>.
 * Plain ES5 so it runs before any bundle. The OS listener re-reads the stored
 * mode on every change, so it also follows choices made later in the switcher.
 * Allowed by the CSP: script-src already includes 'unsafe-inline' (see
 * next.config.mjs) for Next.js's own inline bootstrap scripts.
 */
export const THEME_SCRIPT = `(function(){try{var K="${THEME_KEY}",M=["system","light","dark","amoled"],d=document.documentElement,q=window.matchMedia("(prefers-color-scheme: dark)");function g(){var m=null;try{var c=document.cookie.split(";");for(var i=0;i<c.length;i++){var p=c[i].replace(/^ +/,"");if(p.indexOf(K+"=")===0){m=decodeURIComponent(p.slice(K.length+1))}}}catch(e){}if(M.indexOf(m)<0){try{m=window.localStorage.getItem(K)}catch(e){m=null}}return M.indexOf(m)<0?"system":m}function a(m){var r=m==="system"?(q.matches?"dark":"light"):m;d.classList.toggle("dark",r!=="light");d.classList.toggle("amoled",r==="amoled");d.setAttribute("data-theme",r)}a(g());var f=function(){if(g()==="system")a("system")};if(q.addEventListener){q.addEventListener("change",f)}else if(q.addListener){q.addListener(f)}}catch(e){}})();`;
