"use client";

import { applyRidTheme } from "@/lib/rid-theme";
import { BrandingSettings, ThemeMode } from "@zitadel/proto/zitadel/settings/v2/branding_settings_pb";
import { ReactNode, useLayoutEffect } from "react";
import { forcedThemeFor, setThemeMode } from "./branding-context";

type Props = {
  branding: BrandingSettings | undefined;
  children: ReactNode;
};

export const ThemeWrapper = ({ children, branding }: Props) => {
  // Rightful ID fork: setTheme() is intentionally NOT called here. It writes
  // Zitadel default theme variables as inline styles on <html>, which would
  // override the fork's Craft Science palette (src/styles/craft-science-skin.css)
  // and break the fixed Dribbble-reference design. Theme mode (light/dark)
  // and custom fonts below still respect the org branding policy.

  // Apply custom font from branding settings before paint to avoid FOUC.
  // When a custom font is uploaded via the label/branding policy, fontUrl
  // contains a fully-resolved URL to the font file served by the assets API.
  // We inject a @font-face rule and set a CSS custom property so the entire
  // login UI picks up the custom font with the existing font as fallback.
  useLayoutEffect(() => {
    const STYLE_ID = "zitadel-custom-font";

    if (branding?.fontUrl) {
      let fontSrc: string;
      try {
        fontSrc = new URL(branding.fontUrl).href;
      } catch {
        // Malformed URL — skip custom font
        return;
      }

      let styleEl = document.getElementById(STYLE_ID) as HTMLStyleElement | null;
      if (!styleEl) {
        styleEl = document.createElement("style");
        styleEl.id = STYLE_ID;
        document.head.appendChild(styleEl);
      }
      // Capture the current font-family (Lato from next/font) before overriding,
      // so it serves as fallback if the custom font fails to load.
      const existingFont = getComputedStyle(document.documentElement).fontFamily || "sans-serif";
      const fontStack = `'ZitadelCustomFont', ${existingFont}`;

      styleEl.textContent = `
        @font-face {
          font-family: 'ZitadelCustomFont';
          font-style: normal;
          font-display: swap;
          src: url('${fontSrc}');
        }
      `;

      document.documentElement.style.setProperty("--zitadel-font-family", fontStack);
      // Inline style overrides the class-based Lato from next/font
      document.documentElement.style.setProperty("font-family", fontStack);
    } else {
      // No custom font — remove injected style and let Lato class take over
      const existing = document.getElementById(STYLE_ID);
      if (existing) {
        existing.remove();
      }
      document.documentElement.style.removeProperty("--zitadel-font-family");
      document.documentElement.style.removeProperty("font-family");
    }

    return () => {
      const existing = document.getElementById(STYLE_ID);
      if (existing) {
        existing.remove();
      }
      document.documentElement.style.removeProperty("--zitadel-font-family");
      document.documentElement.style.removeProperty("font-family");
    };
  }, [branding?.fontUrl]);

  // Rightful ID fork: publish the org's themeMode to the module-level store
  // before paint. ThemeProvider turns LIGHT / DARK into next-themes'
  // forcedTheme (shown, never stored as the user's choice) and hides the
  // switch; AUTO / UNSPECIFIED keep the user's own choice (system, light,
  // dark or AMOLED) instead of resetting it to system on every page.
  useLayoutEffect(() => {
    const mode = branding?.themeMode ?? ThemeMode.UNSPECIFIED;
    setThemeMode(mode);
    const forced = forcedThemeFor(mode);
    if (forced) {
      applyRidTheme(forced);
    }
  }, [branding?.themeMode]);

  return <div>{children}</div>;
};
