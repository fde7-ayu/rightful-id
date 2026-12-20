"use client";

import { ThemeMode } from "@zitadel/proto/zitadel/settings/v2/branding_settings_pb";
import { useSyncExternalStore } from "react";

/**
 * Module-level store for themeMode from branding settings.
 * This is used instead of React Context because ThemeSwitch in the layout
 * is a sibling of (not a descendant of) the ThemeWrapper/DynamicTheme tree.
 */
let currentThemeMode = 0; // Default to UNSPECIFIED
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

export function setThemeMode(mode: number) {
  if (currentThemeMode !== mode) {
    currentThemeMode = mode;
    notifyListeners();
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return currentThemeMode;
}

/**
 * Hook to subscribe to themeMode changes using React 18+ useSyncExternalStore.
 * Ensures ThemeSwitch always sees a consistent snapshot during concurrent renders.
 */
export function useThemeMode(): number {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

/**
 * Rightful ID fork: the theme an org label policy forces (LIGHT or DARK), or
 * undefined when the user may choose (AUTO / UNSPECIFIED).
 */
export function forcedThemeFor(mode: number): "light" | "dark" | undefined {
  if (mode === ThemeMode.LIGHT) return "light";
  if (mode === ThemeMode.DARK) return "dark";
  return undefined;
}

/** Synchronous read of the forced theme, for layout effects. */
export function getForcedTheme(): "light" | "dark" | undefined {
  return forcedThemeFor(currentThemeMode);
}
