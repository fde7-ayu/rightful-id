"use client";

import { type ReactNode, useEffect, useState } from "react";
import { applyThemeMode, readThemeMode, saveThemeMode, THEME_KEY, type ThemeMode } from "@/lib/theme";
import { AmoledIcon, MonitorIcon, MoonIcon, SunIcon } from "./icons";

const OPTIONS: { mode: ThemeMode; label: string; Icon: (p: { className?: string }) => ReactNode }[] = [
  { mode: "system", label: "System theme", Icon: MonitorIcon },
  { mode: "light", label: "Light", Icon: SunIcon },
  { mode: "dark", label: "Dark", Icon: MoonIcon },
  { mode: "amoled", label: "AMOLED black", Icon: AmoledIcon },
];

/**
 * Theme switcher: four 32px icon buttons in a 36px pill (system, light, dark,
 * AMOLED black). The choice is saved in the shared `rid_theme` cookie and
 * localStorage and applied to <html> at once; see lib/theme.ts. The inline
 * head script applies it before paint on the next load and follows the OS
 * while "system" is chosen.
 */
export function ThemeSwitcher({
  orientation = "horizontal",
  className = "",
}: {
  orientation?: "horizontal" | "vertical";
  className?: string;
}) {
  // Unknown until mounted: the server cannot see the stored choice.
  const [mode, setMode] = useState<ThemeMode | null>(null);

  useEffect(() => {
    setMode(readThemeMode());
    // Keep several open tabs (and the other Rightful ID apps' tabs on this
    // origin) in step when the choice changes elsewhere.
    const onStorage = (e: StorageEvent) => {
      if (e.key !== THEME_KEY) return;
      const next = readThemeMode();
      setMode(next);
      applyThemeMode(next);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  function choose(next: ThemeMode) {
    setMode(next);
    saveThemeMode(next);
    applyThemeMode(next);
  }

  const vertical = orientation === "vertical";

  return (
    <div
      role="group"
      aria-label="Theme"
      className={`inline-flex shrink-0 gap-0.5 rounded-full border border-line bg-muted p-px ${
        vertical ? "w-9 flex-col" : "h-9"
      } ${className}`}
    >
      {OPTIONS.map(({ mode: m, label, Icon }) => {
        const active = mode === m;
        return (
          <button
            key={m}
            type="button"
            onClick={() => choose(m)}
            aria-label={label}
            aria-pressed={active}
            title={label}
            className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
              active ? "bg-frame text-fg shadow-low ring-1 ring-line" : "text-fg-muted hover:bg-hover hover:text-fg"
            }`}
          >
            <Icon className="h-4 w-4" />
          </button>
        );
      })}
    </div>
  );
}
