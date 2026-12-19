"use client";
import { ThemeProvider as ThemeP } from "next-themes";
import { ReactNode } from "react";

export function ThemeProvider({ children }: { children: ReactNode }) {
  return (
    // Rightful ID fork: the sign-in UI is light-first (Dribbble-reference
    // redesign), so the default theme is "light" instead of following the
    // system preference. The theme switch and the org label policy (ThemeMode)
    // still override it.
    <ThemeP attribute="class" defaultTheme="light" storageKey="cp-theme" value={{ dark: "dark" }}>
      {children}
    </ThemeP>
  );
}
