"use client";
import {
  RID_RESOLVED_THEMES,
  RID_THEME_KEY,
  RidThemeMode,
  applyRidTheme,
  isRidThemeMode,
  readRidThemeCookie,
  resolveRidTheme,
  systemPrefersDark,
} from "@/lib/rid-theme";
import { ThemeProvider as ThemeP, useTheme } from "next-themes";
import { ReactNode, useEffect, useLayoutEffect, useRef } from "react";
import { forcedThemeFor, getForcedTheme, useThemeMode } from "./branding-context";

// useLayoutEffect on the client (applies before paint), useEffect on the server.
// Stable array: next-themes uses it in hook dependencies.
const NEXT_THEMES = [...RID_RESOLVED_THEMES];

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Rightful ID fork: next-themes holds the theme state (modes system, light,
 * dark, amoled; stored in localStorage `rid_theme`) and sets data-theme on
 * <html>. ThemeDomSync adds the classes of the shared contract (`dark` for
 * dark and amoled, `amoled` for amoled), which next-themes cannot set for one
 * theme. The first paint is handled by RID_THEME_INIT_SCRIPT in the layout's
 * <head>, which also reads the shared `rid_theme` cookie (see
 * src/lib/rid-theme.ts). An org label policy that forces light or dark is
 * passed as forcedTheme, so it is shown but never stored as the user's
 * choice. Default for a new visitor: system.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const forcedTheme = forcedThemeFor(useThemeMode());

  return (
    <ThemeP
      attribute="data-theme"
      themes={NEXT_THEMES}
      enableSystem
      defaultTheme="system"
      storageKey={RID_THEME_KEY}
      enableColorScheme={false}
      forcedTheme={forcedTheme}
    >
      {children}
      {/* After children: its layout effect runs after ThemeWrapper's, so it sees a forced theme. */}
      <ThemeDomSync />
    </ThemeP>
  );
}

function ThemeDomSync() {
  const { theme, forcedTheme, systemTheme, setTheme } = useTheme();

  useIsomorphicLayoutEffect(() => {
    const forced = forcedTheme ?? getForcedTheme();
    const mode: RidThemeMode = isRidThemeMode(forced) ? forced : isRidThemeMode(theme) ? theme : "system";
    const prefersDark = systemTheme ? systemTheme === "dark" : systemPrefersDark();
    applyRidTheme(resolveRidTheme(mode, prefersDark));
  }, [theme, forcedTheme, systemTheme]);

  // Another Rightful ID app may have changed the shared cookie while this tab
  // was in the background: pick it up when the tab comes back.
  const themeRef = useRef(theme);
  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);
  useEffect(() => {
    const syncFromCookie = () => {
      if (document.visibilityState !== "visible") return;
      const fromCookie = readRidThemeCookie();
      if (fromCookie && fromCookie !== themeRef.current) setTheme(fromCookie);
    };
    document.addEventListener("visibilitychange", syncFromCookie);
    window.addEventListener("focus", syncFromCookie);
    return () => {
      document.removeEventListener("visibilitychange", syncFromCookie);
      window.removeEventListener("focus", syncFromCookie);
    };
  }, [setTheme]);

  return null;
}
