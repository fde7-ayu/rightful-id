import { ThemeWrapper } from "@/components/theme-wrapper";
import { LockClosedIcon } from "@heroicons/react/24/outline";
import { BrandingSettings } from "@zitadel/proto/zitadel/settings/v2/branding_settings_pb";
import { ReactNode } from "react";
import { Translated } from "../translated";
import { BrandMark } from "./brand-mark";
import { BrandPanel } from "./brand-panel";

/**
 * Rightful ID fork: the frame of every sign-in screen.
 *
 * Follows the owner's admin references: a soft paper canvas with one white,
 * rounded, hairline-bordered panel on it.
 *
 * - DESKTOP (lg, 1024px and up): split panel. Left: the form column (brand
 *   lockup, page content, "Secured by" footer) in a 400px column. Right: an
 *   inset branded panel (brand-panel.tsx), aria-hidden.
 * - TABLET (640-1023px): one narrower card (max 480px), form only.
 * - MOBILE (< 640px, down to 360px): the card fills the screen edge to edge
 *   (no rounding, no border). Extra bottom padding keeps the floating language
 *   and theme switcher (layout.tsx) clear of the footer.
 *
 * Colours live in the --auth-* variables in craft-science-skin.css, so light
 * and dark mode are defined in one place. Theme mode and the custom font from
 * the org label policy still apply through ThemeWrapper.
 */
export function AuthShell({ branding, children }: { branding?: BrandingSettings; children: ReactNode }) {
  return (
    <ThemeWrapper branding={branding}>
      <div
        className="auth-shell relative flex min-h-dvh w-full items-stretch justify-center sm:items-center sm:px-6 sm:py-10 lg:px-8"
        data-testid="auth-shell"
      >
        <div className="auth-card flex w-full flex-col sm:max-w-[480px] lg:max-w-[1120px] lg:flex-row lg:p-2">
          {/* LEFT: form column */}
          <main className="flex min-w-0 flex-1 flex-col px-5 pt-6 pb-28 sm:px-10 sm:pt-9 sm:pb-9 lg:min-h-[660px] lg:px-14 lg:py-10">
            <div className="mx-auto flex w-full max-w-[400px] min-w-0 flex-1 flex-col">
              <header className="flex shrink-0 items-center">
                <BrandMark />
              </header>

              <div className="flex flex-1 flex-col justify-center py-10 sm:py-12">
                <div className="auth-content flex w-full min-w-0 flex-col gap-6">{children}</div>
              </div>

              <footer className="auth-footer flex shrink-0 items-center gap-1.5 text-[12px] leading-5">
                <LockClosedIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <Translated i18nKey="securedBy" namespace="authShell" />
              </footer>
            </div>
          </main>

          {/* RIGHT: branded panel (desktop only, decorative) */}
          <aside className="auth-panel relative hidden min-w-0 lg:block lg:w-[46%]" aria-hidden="true">
            <BrandPanel />
          </aside>
        </div>
      </div>
    </ThemeWrapper>
  );
}
