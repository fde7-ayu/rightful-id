import { ThemeWrapper } from "@/components/theme-wrapper";
import { BrandingSettings } from "@zitadel/proto/zitadel/settings/v2/branding_settings_pb";
import { ReactNode } from "react";
import { BrandMark } from "./brand-mark";
import { DashboardMockup } from "./dashboard-mockup";

/**
 * Rightful ID fork — light split-card shell for the sign-in pages, rebuilt
 * from the Dribbble references (local/design-refs + chat attachments):
 *
 * - PAGE: soft blue-grey canvas, one large white rounded card centred on it
 *   (near-black canvas in dark mode).
 * - LEFT (~54%): the form column — brand lockup on top, page content
 *   vertically centred in a ~400px column.
 * - RIGHT (~46%, hidden on mobile): soft indigo gradient panel with a
 *   floating dashboard mockup + chips (see dashboard-mockup.tsx).
 * - MOBILE: single column, card fills the viewport padding.
 *
 * Theming: light-first. The org label policy (set via ThemeWrapper →
 * setTheme) still writes the theme variables as inline styles on <html>, so
 * branding configuration keeps working; dark mode flips the canvas/card and
 * the shared Zitadel theme variables follow automatically.
 */
export function AuthShell({ branding, children }: { branding?: BrandingSettings; children: ReactNode }) {
  return (
    <ThemeWrapper branding={branding}>
      <div
        className="auth-shell relative flex min-h-dvh w-full items-center justify-center bg-[#e8eaf0] px-4 py-6 dark:bg-[#0a0a0c] sm:px-6 md:py-10"
        data-testid="auth-shell"
      >
        <div className="flex w-full max-w-6xl flex-col overflow-hidden rounded-[28px] bg-white shadow-[0_30px_90px_-25px_rgba(25,30,70,0.35)] md:flex-row dark:bg-[#141416] dark:shadow-[0_30px_90px_-25px_rgba(0,0,0,0.8)]">
          {/* LEFT — form panel */}
          <div className="flex flex-1 flex-col px-6 py-8 sm:px-10 md:min-h-[600px] md:px-12 md:py-10">
            <BrandMark className="shrink-0" />
            <div className="flex flex-1 flex-col justify-center py-10">
              <div className="mx-auto flex w-full max-w-[400px] flex-col gap-6">{children}</div>
            </div>
          </div>

          {/* RIGHT — visual panel (desktop only) */}
          <aside
            className="relative hidden overflow-hidden bg-gradient-to-br from-[#dfe4fb] via-[#e7e5f8] to-[#c9d2f2] md:block md:w-[46%] dark:from-[#161a30] dark:via-[#141628] dark:to-[#0f1120]"
            aria-hidden="true"
          >
            <DashboardMockup />
          </aside>
        </div>
      </div>
    </ThemeWrapper>
  );
}