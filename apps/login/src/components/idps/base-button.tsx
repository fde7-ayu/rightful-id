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
        `text-text-light-500 focus:border-primary-light-500 dark:text-text-dark-500 focus:dark:border-primary-dark-500 flex min-h-11 w-full cursor-pointer flex-row items-center px-4 py-2.5 text-sm font-medium transition-all outline-none hover:border-[#161615]/40 hover:dark:border-white/40 disabled:cursor-wait disabled:opacity-70`,
        buttonRoundness,
        idpButtonAppearance,
        `bg-background-light-400 dark:bg-background-dark-500`, // Keep background as fallback for non-glass themes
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
