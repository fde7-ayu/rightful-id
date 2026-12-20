import "@/styles/globals.scss";

import { BackgroundWrapper } from "@/components/background-wrapper";
import { LanguageProvider } from "@/components/language-provider";
import { LanguageSwitcher } from "@/components/language-switcher";
import { Skeleton } from "@/components/skeleton";
import { ThemeProvider } from "@/components/theme-provider";
import ThemeSwitch from "@/components/theme-switch";
import { LANGS, getLanguage } from "@/lib/i18n";
import { getServiceConfig } from "@/lib/server/service-url";
import { getAllowedLanguages } from "@/lib/server/zitadel";
import * as Tooltip from "@radix-ui/react-tooltip";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Lato } from "next/font/google";
import { headers } from "next/headers";
import React, { Suspense } from "react";

const lato = Lato({
  weight: ["400", "700", "900"],
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("common");
  return { title: t("title") };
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
    <html className={`${lato.className}`} suppressHydrationWarning>
      <head />
      <body className="bg-background-light-600 dark:bg-background-dark-600">
        <ThemeProvider>
          <Tooltip.Provider>
            <Suspense
              fallback={
                <div className="relative flex min-h-dvh w-full items-center justify-center bg-[#e8eaf0] dark:bg-[#0a0a0c]">
                  <div className="w-full max-w-[400px] rounded-[28px] bg-white p-8 shadow-xl dark:bg-[#141416]">
                    <Skeleton>
                      <div className="h-40"></div>
                    </Skeleton>
                  </div>
                </div>
              }
            >
              <LanguageProvider>
                <BackgroundWrapper className="relative min-h-dvh w-full">{children}</BackgroundWrapper>
                <div className="fixed right-4 bottom-4 z-50 flex flex-row items-center gap-4 md:right-6 md:bottom-6">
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