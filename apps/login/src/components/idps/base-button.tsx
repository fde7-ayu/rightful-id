"use client";

import { APPEARANCE_STYLES, getComponentRoundness, getThemeConfig } from "@/lib/theme";
import { clsx } from "clsx";
import { Loader2Icon } from "lucide-react";
import { ButtonHTMLAttributes, DetailedHTMLProps, forwardRef } from "react";
import { useFormStatus } from "react-dom";

export type SignInWithIdentityProviderProps = DetailedHTMLProps<
  ButtonHTMLAttributes<HTMLButtonElement>,
  HTMLButtonElement
> & {
  name?: string;
  e2e?: string;
};

// Helper function to get default IDP button appearance from centralized theme system
function getDefaultIdpButtonAppearance(): string {
  const themeConfig = getThemeConfig();
  const appearance = APPEARANCE_STYLES[themeConfig.appearance];
  return appearance?.["idp-button"] || "border border-divider-light dark:border-divider-dark"; // Fallback to basic border
}

export const BaseButton = forwardRef<HTMLButtonElement, SignInWithIdentityProviderProps>(function BaseButton(props, ref) {
  const formStatus = useFormStatus();
  const buttonRoundness = getComponentRoundness("button");
  const idpButtonAppearance = getDefaultIdpButtonAppearance();

  return (
    <button
      {...props}
      type="submit"
      ref={ref}
      disabled={formStatus.pending}
      className={clsx(
        `flex min-h-11 w-full cursor-pointer flex-row items-center px-4 py-2.5 text-sm font-medium text-[#161615] transition-colors outline-none disabled:cursor-wait disabled:opacity-70 dark:text-[#ecebe6]`,
        buttonRoundness,
        idpButtonAppearance,
        // Rightful ID fork: the same white, hairline-bordered control as the
        // secondary buttons (see craft-science-skin.css).
        `border-[#e2e1dc] bg-white shadow-[0_1px_2px_#1616150d] hover:border-[#c9c8c2] hover:bg-[#f7f7f4] dark:border-white/[0.12] dark:bg-white/[0.04] dark:shadow-none hover:dark:border-white/25 hover:dark:bg-white/[0.08]`,
        props.className,
      )}
    >
      {/* Rightful ID fork: icon + label centered (Apple-ID style), spinner on the right */}
      <div className="flex w-full items-center justify-center gap-3">
        <div className="flex flex-row items-center justify-center gap-3">{props.children}</div>
        {formStatus.pending && <Loader2Icon className="h-4 w-4 shrink-0 animate-spin" data-keeps-moving="" aria-hidden="true" />}
      </div>
    </button>
  );
});
