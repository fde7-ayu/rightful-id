import "@/styles/globals.scss";

import { BackgroundWrapper } from "@/components/background-wrapper";
import { LanguageProvider } from "@/components/language-provider";
import { LanguageSwitcher } from "@/components/language-switcher";
import { Skeleton } from "@/components/skeleton";
import { ThemeProvider } from "@/components/theme-provider";
import ThemeSwitch from "@/components/theme-switch";
import { LANGS, getLanguage } from "@/lib/i18n";
import { RID_THEME_INIT_SCRIPT } from "@/lib/rid-theme";
import { getServiceConfig } from "@/lib/server/service-url";
import { getAllowedLanguages } from "@/lib/server/zitadel";
import * as Tooltip from "@radix-ui/react-tooltip";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { headers } from "next/headers";
import React, { Suspense } from "react";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("common");
  // Rightful ID fork: the R mark on a transparent background. The SVG adapts
  // to light/dark browser chrome; the .ico/PNGs are transparent fallbacks.
  // Root-relative paths, like site.webmanifest: assumes an empty basePath.
  return {
    title: t("title"),
    icons: {
      icon: [
        { url: "/favicon/rightful-mark.svg", type: "image/svg+xml" },
        { url: "/favicon/favicon.ico", sizes: "16x16 32x32" },
      ],
      shortcut: "/favicon/favicon.ico",
      apple: { url: "/favicon/apple-touch-icon.png", sizes: "180x180" },
    },
    manifest: "/favicon/site.webmanifest",
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const _headers = await headers();
  const { serviceConfig } = getServiceConfig(_headers);

  let languages = LANGS;
  try {
    const settings = await getAllowedLanguages({ serviceConfig });
    if (settings.allowedLanguages?.length) {
      languages = settings.allowedLanguages
        .filter((code) => LANGS.find((l) => l.code === code))
        .map((code) => getLanguage(code));
    }
  } catch (e) {
    console.error("Failed to load supported languages", e);
  }

  // Rightful ID fork: full-bleed shell. The pages themselves render the
  // light split-card AuthShell (src/components/auth/auth-shell.tsx); this
  // layout only provides the page background, the providers and a floating
  // language/theme switcher in the bottom-right corner.
  return (
    <html suppressHydrationWarning>
      <head>
        {/* Rightful ID fork: applies the saved theme (rid_theme cookie, then
            localStorage) to <html> before the first paint, so there is no
            flash. The CSP allows inline scripts ('unsafe-inline' in
            src/lib/server/csp.ts); the next-themes script runs the same way. */}
        <script id="rid-theme-init" dangerouslySetInnerHTML={{ __html: RID_THEME_INIT_SCRIPT }} />
      </head>
      <body className="bg-background-light-600 dark:bg-background-dark-600">
        <ThemeProvider>
          <Tooltip.Provider>
            <Suspense
              fallback={
                <div className="relative flex min-h-dvh w-full items-center justify-center bg-[#efeee9] px-4 dark:bg-[#0c0c0b]">
                  <div className="w-full max-w-[480px] rounded-2xl border border-[#1616151a] bg-white p-8 shadow-[0_1px_2px_#1616150a] dark:border-white/10 dark:bg-[#141413]">
                    <Skeleton>
                      <div className="h-40"></div>
                    </Skeleton>
                  </div>
                </div>
              }
            >
              <LanguageProvider>
                <BackgroundWrapper className="relative min-h-dvh w-full">{children}</BackgroundWrapper>
                {/* Rightful ID fork: one soft pill holding language + theme (styled in craft-science-skin.css) */}
                <div className="auth-switchers fixed right-4 bottom-4 z-50 flex flex-row items-center gap-1 md:right-6 md:bottom-6">
                  <LanguageSwitcher languages={languages} />
                  <ThemeSwitch />
                </div>
              </LanguageProvider>
            </Suspense>
          </Tooltip.Provider>
        </ThemeProvider>
      </body>
    </html>
  );
}
