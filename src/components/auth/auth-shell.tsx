import { ThemeWrapper } from "@/components/theme-wrapper";
import { BrandingSettings } from "@zitadel/proto/zitadel/settings/v2/branding_settings_pb";
import { ReactNode } from "react";
import { CircuitPattern } from "./circuit-pattern";

/**
 * Rightful ID fork — Apple-ID-style split-screen shell for the sign-in pages
 * (see CHANGES.md and the design reference in local/brand-assets).
 *
 * Layout:
 * - LEFT (~52%, hidden on mobile): near-black brand panel with a subtle
 *   circuit-board pattern and the Rightful ID logo + wordmark pinned to the
 *   bottom-left corner.
 * - RIGHT (~48%): the page content, vertically centered in a left-aligned
 *   ~380px column on the dark surface.
 * - MOBILE: single column, logo on top, full-width content.
 *
 * Theming: the shell is dark-first — it forces the `dark` class on its own
 * subtree, so every `dark:` utility and `--theme-dark-*` variable applies
 * inside it regardless of the visitor's system theme. The variables still
 * come from the org label policy (set via ThemeWrapper → setTheme), so the
 * branding configuration keeps working; only the neutral panel/circuit
 * colors are new shell-local variables (see craft-science-skin.css).
 *
 * ThemeWrapper is kept as the outermost layer so branding (colors, themeMode,
 * custom font) behaves exactly as it did with DynamicTheme.
 */
export function AuthShell({ branding, children }: { branding?: BrandingSettings; children: ReactNode }) {
  return (
    <ThemeWrapper branding={branding}>
      <div className="auth-shell dark relative flex min-h-dvh w-full flex-col md:flex-row" data-testid="auth-shell">
        {/* LEFT — brand panel (desktop only) */}
        <aside
          className="relative hidden overflow-hidden md:block md:w-[52%] md:shrink-0"
          style={{ backgroundColor: "var(--auth-panel-black, #0a0a0a)" }}
          aria-hidden="true"
        >
          <CircuitPattern />
          <div className="absolute bottom-10 left-10 z-10 md:bottom-12 md:left-12">
            <img src="/rightful-logo-dark.svg" alt="" className="w-44 max-w-[55%]" draggable={false} />
          </div>
        </aside>

        {/* RIGHT — content column */}
        <main
          className="relative flex flex-1 flex-col items-center justify-center px-6 py-12 md:px-12"
          style={{ backgroundColor: "var(--theme-dark-background-500, #0c0c0b)" }}
        >
          <div className="w-full max-w-[380px]">
            {/* Mobile: logo on top */}
            <div className="mb-10 md:hidden">
              <img src="/rightful-logo-dark.svg" alt="Rightful ID" className="h-9 w-auto" draggable={false} />
            </div>
            <div className="flex w-full flex-col gap-6">{children}</div>
          </div>
        </main>
      </div>
    </ThemeWrapper>
  );
}