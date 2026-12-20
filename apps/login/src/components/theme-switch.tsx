"use client";

import { RidThemeMode, isRidThemeMode, writeRidThemeCookie } from "@/lib/rid-theme";
import { APPEARANCE_STYLES, getComponentRoundness, getThemeConfig } from "@/lib/theme";
import { ComputerDesktopIcon, MoonIcon, SunIcon } from "@heroicons/react/24/outline";
import { ThemeMode } from "@zitadel/proto/zitadel/settings/v2/branding_settings_pb";
import { useTheme } from "next-themes";
import { ReactNode, useEffect, useState } from "react";
import { useThemeMode } from "./branding-context";
function getThemeToggleRoundness() {
  return getComponentRoundness("themeSwitch");
}

// Helper function to get card appearance styles for the theme switch wrapper
function getThemeSwitchCardAppearance(): string {
  const themeConfig = getThemeConfig();
  const appearance = APPEARANCE_STYLES[themeConfig.appearance];
  return appearance?.card || "bg-black/5 dark:bg-white/5"; // Fallback to current styling
}

// Helper function to get selected button styling for clear visibility
function getSelectedButtonStyle(isSelected: boolean): string {
  const themeConfig = getThemeConfig();

  if (!isSelected) {
    return "text-gray-400 hover:text-gray-300 dark:text-gray-500 dark:hover:text-gray-400";
  }

  // Selected state styling based on appearance theme
  switch (themeConfig.appearance) {
    case "glass":
      return "bg-white/30 dark:bg-black/30 text-gray-900 dark:text-white shadow-lg backdrop-blur-sm border border-white/40 dark:border-white/20";
    case "material":
      return "bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-md";
    case "flat":
    default:
      return "bg-white dark:bg-gray-800 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-700";
  }
}

// Rightful ID fork: the true-black AMOLED mode. A black disc with a light
// ring, so it reads in every theme.
function AmoledIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="7.25" fill="#000000" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

const THEME_OPTIONS: { mode: RidThemeMode; label: string; Icon: (props: { className?: string }) => ReactNode; iconClass: string }[] = [
  { mode: "system", label: "Switch to system mode", Icon: ComputerDesktopIcon, iconClass: "h-4 w-4" },
  { mode: "light", label: "Switch to light mode", Icon: SunIcon, iconClass: "h-5 w-5" },
  { mode: "dark", label: "Switch to dark mode", Icon: MoonIcon, iconClass: "h-4 w-4" },
  { mode: "amoled", label: "Switch to AMOLED black mode", Icon: AmoledIcon, iconClass: "h-4 w-4" },
];

export default function ThemeSwitch() {
  const [mounted, setMounted] = useState(false);
  const { theme, setTheme } = useTheme();
  const themeMode = useThemeMode();
  const toggleRoundness = getThemeToggleRoundness();
  const cardAppearance = getThemeSwitchCardAppearance();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  // Hide toggle when theme is forced to light or dark only
  if (themeMode === ThemeMode.LIGHT || themeMode === ThemeMode.DARK) {
    return null;
  }

  const current: RidThemeMode = isRidThemeMode(theme) ? theme : "system";

  // Rightful ID fork: the choice is saved in next-themes (localStorage
  // `rid_theme`) and in the `rid_theme` cookie shared by all Rightful ID apps.
  const choose = (mode: RidThemeMode) => {
    setTheme(mode);
    writeRidThemeCookie(mode);
  };

  // themeMode is AUTO (1) or UNSPECIFIED (0): show system, light, dark, AMOLED
  return (
    <div className={`flex space-x-1 p-1 ${toggleRoundness} ${cardAppearance}`} role="group" aria-label="Theme">
      {THEME_OPTIONS.map(({ mode, label, Icon, iconClass }) => (
        <button
          key={mode}
          type="button"
          className={`flex h-8 w-8 flex-row items-center justify-center ${toggleRoundness} transition-colors ${getSelectedButtonStyle(current === mode)}`}
          onClick={() => choose(mode)}
          aria-label={label}
          aria-pressed={current === mode}
          title={label}
        >
          <Icon className={iconClass} />
        </button>
      ))}
    </div>
  );
}
