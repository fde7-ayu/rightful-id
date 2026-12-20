import { FingerPrintIcon, ShieldCheckIcon, UserGroupIcon } from "@heroicons/react/24/outline";
import { ReactNode } from "react";
import { Translated } from "../translated";
import { RMark } from "./brand-mark";

/**
 * Rightful ID fork: the branded side panel of the sign-in card (desktop only).
 *
 * A calm inset panel on the soft paper tone, in the style of the owner's
 * admin references: a small status pill, the large R mark (ink on the
 * transparent panel, never on a white tile), the "Rightful ID" wordmark, one
 * line of copy and a short hairline list of what the account gives you.
 *
 * Purely presentational: the parent <aside> is aria-hidden, so nothing here
 * is announced twice. No product mock-ups and no other brands.
 */
function Feature({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <li className="auth-feature flex items-center gap-3 px-4 py-3">
      <span className="auth-feature-icon flex h-8 w-8 shrink-0 items-center justify-center rounded-lg">{icon}</span>
      <span className="text-[14px] font-medium">{children}</span>
    </li>
  );
}

export function BrandPanel() {
  return (
    <div className="auth-panel-inner relative flex h-full flex-col justify-between overflow-hidden p-10 xl:p-12">
      {/* hairline grid, faded towards the edges */}
      <div className="auth-panel-grid pointer-events-none absolute inset-0" />

      <div className="relative">
        <span className="auth-pill inline-flex items-center gap-2 rounded-full px-3 py-1 text-[12px] font-medium">
          <span className="auth-pill-dot h-1.5 w-1.5 rounded-full" />
          <Translated i18nKey="secure" namespace="authShell" />
        </span>
      </div>

      <div className="auth-panel-hero relative">
        <RMark className="auth-panel-mark h-[86px] w-[106px]" />
        <p className="mt-8 text-[30px] leading-9 font-semibold tracking-[-0.025em]">
          Rightful <span className="auth-accent">ID</span>
        </p>
        <p className="mt-3 max-w-[22rem] text-[17px] leading-6 font-medium tracking-[-0.011em]">
          <Translated i18nKey="panelTitle" namespace="authShell" />
        </p>
        <p className="auth-muted mt-2 max-w-[24rem] text-[14px] leading-[22px]">
          <Translated i18nKey="panelDescription" namespace="authShell" />
        </p>
      </div>

      <ul className="auth-feature-list relative overflow-hidden rounded-xl">
        <Feature icon={<ShieldCheckIcon className="h-[18px] w-[18px]" />}>
          <Translated i18nKey="featureSso" namespace="authShell" />
        </Feature>
        <Feature icon={<FingerPrintIcon className="h-[18px] w-[18px]" />}>
          <Translated i18nKey="featureMfa" namespace="authShell" />
        </Feature>
        <Feature icon={<UserGroupIcon className="h-[18px] w-[18px]" />}>
          <Translated i18nKey="featureRoles" namespace="authShell" />
        </Feature>
      </ul>
    </div>
  );
}
