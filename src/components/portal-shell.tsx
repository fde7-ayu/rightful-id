import { ReactNode } from "react";
import { CircuitPattern } from "./circuit-pattern";

/**
 * Rightful ID — split-screen dark shell for the portal (simplified from the
 * sign-in shell): near-black brand panel with circuit pattern + logo pinned
 * bottom-left; dark content column on the right. Mobile: single column.
 */
export function PortalShell({ children }: { children: ReactNode }) {
  return (
    <div className="shell" data-testid="portal-shell">
      {/* LEFT — brand panel (desktop only) */}
      <aside className="shell-panel" aria-hidden="true">
        <CircuitPattern />
        <div className="shell-panel-logo">
          <img src="/rightful-logo-dark.svg" alt="" draggable={false} />
        </div>
      </aside>

      {/* RIGHT — content column */}
      <main className="shell-main">
        <div className="shell-content">
          <div className="shell-mobile-logo">
            <img src="/rightful-logo-dark.svg" alt="Rightful ID" style={{ height: "2.25rem", width: "auto" }} draggable={false} />
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
