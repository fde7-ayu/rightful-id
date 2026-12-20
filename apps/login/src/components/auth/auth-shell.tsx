import { ThemeWrapper } from "@/components/theme-wrapper";
import { BrandingSettings } from "@zitadel/proto/zitadel/settings/v2/branding_settings_pb";
import { ReactNode } from "react";
import { BrandMark } from "./brand-mark";
import { DashboardMockup } from "./dashboard-mockup";

/**
 * Rightful ID fork — split-card shell for every sign-in screen.
 *
 * - PAGE: Craft Science paper canvas (near-black in dark mode) with one calm
 *   card centred on it.
 * - LEFT: the form column — brand lockup on top, page content vertically
 *   centred in a ~400px column.
 * - RIGHT (lg, 1024px and up, only): soft green-tinted panel with the decorative,
 *   aria-hidden illustration (see dashboard-mockup.tsx).
 * - TABLET (640–1023px): one narrower card (max 560px), form only.
 * - MOBILE (< 640px): the card fills the screen edge to edge (no rounding, no
 *   shadow) so the form keeps its full width on 360px phones. Extra bottom
 *   padding keeps the floating language and theme switcher (layout.tsx) clear
 *   of the last form element.
 *
 * Colours come from the --auth-* variables in craft-science-skin.css, so light
 * and dark mode are handled in one place. Theme mode and the custom font from
 * the org label policy still apply through ThemeWrapper.
 */
export function AuthShell({ branding, children }: { branding?: BrandingSettings; children: ReactNode }) {
  return (
    <ThemeWrapper branding={branding}>
      <div
        className="auth-shell relative flex min-h-dvh w-full items-stretch justify-center sm:items-center sm:px-6 sm:py-8 lg:py-10"
        data-testid="auth-shell"
      >
        <div className="auth-card flex w-full flex-col sm:max-w-[560px] lg:max-w-6xl overflow-hidden sm:rounded-[24px] lg:flex-row">
          {/* LEFT — form panel */}
          <main className="flex min-w-0 flex-1 flex-col px-5 pt-6 pb-24 sm:px-10 sm:pt-8 sm:pb-12 lg:min-h-[600px] lg:px-12 lg:py-10">
            <BrandMark className="shrink-0" />
            <div className="flex flex-1 flex-col justify-center pt-8 sm:py-10">
              <div className="auth-content mx-auto flex w-full max-w-[400px] min-w-0 flex-col gap-6">{children}</div>
            </div>
          </main>

          {/* RIGHT — decorative panel (desktop only) */}
          <aside className="auth-panel relative hidden overflow-hidden lg:block lg:w-[44%]" aria-hidden="true">
            <DashboardMockup />
          </aside>
        </div>
      </div>
    </ThemeWrapper>
  );
}
