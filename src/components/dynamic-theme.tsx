import { AuthShell } from "@/components/auth/auth-shell";
import { BrandingSettings } from "@zitadel/proto/zitadel/settings/v2/branding_settings_pb";
import { ReactNode } from "react";

/**
 * DynamicTheme is kept as the page-facing API (every (login) page imports it
 * and unit tests mock it), but it now delegates to the Rightful ID
 * split-screen AuthShell (src/components/auth/auth-shell.tsx).
 *
 * The old implementation switched between a centered card layout and a
 * side-by-side card layout based on NEXT_PUBLIC_THEME_LAYOUT. The Apple-ID
 * style redesign replaces both with the full-viewport AuthShell: brand panel
 * on the left, dark content column on the right, single column on mobile.
 * Children keep the same meaning: first block = heading/description, second
 * block = form — they stack vertically in the content column.
 *
 * Branding keeps flowing through ThemeWrapper inside AuthShell, so the org
 * label policy (colors, logo, themeMode, custom font) still applies.
 */
export function DynamicTheme({ branding, children }: { branding?: BrandingSettings; children: ReactNode }) {
  return <AuthShell branding={branding}>{children}</AuthShell>;
}