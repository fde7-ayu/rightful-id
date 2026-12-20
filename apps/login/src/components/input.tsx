"use client";

import { getComponentRoundness } from "@/lib/theme";
import { CheckCircleIcon, ExclamationCircleIcon } from "@heroicons/react/24/solid";
import { clsx } from "clsx";
import { ChangeEvent, DetailedHTMLProps, forwardRef, InputHTMLAttributes, ReactNode, useId } from "react";

export type TextInputProps = DetailedHTMLProps<InputHTMLAttributes<HTMLInputElement>, HTMLInputElement> & {
  label: string;
  suffix?: string;
  placeholder?: string;
  defaultValue?: string;
  error?: string | ReactNode;
  success?: string | ReactNode;
  disabled?: boolean;
  onChange?: (value: ChangeEvent<HTMLInputElement>) => void;
  onBlur?: (value: ChangeEvent<HTMLInputElement>) => void;
  roundness?: string; // Allow override via props
  /** Rightful ID fork: leading icon rendered inside the field (Dribbble-ref style). */
  icon?: ReactNode;
};

// Rightful ID fork: calm white field with a hairline border and a soft
// shadow (as in the owner's references), a green focus ring, and a red border
// plus red focus ring when the field has an error.
const styles = (error: boolean, disabled: boolean, roundnessClasses: string = "rounded-md") =>
  clsx(
    {
      "h-11 w-full min-w-0 px-3.5 bg-white dark:bg-[#1a1a18] shadow-[0_1px_2px_#1616150d] dark:shadow-none transition-[border-color,box-shadow,background-color] duration-150 grow": true,
      "text-[15px] font-normal text-[#161615] dark:text-[#ecebe6] placeholder:text-[#a3a29b] dark:placeholder:text-[#7c7b75]": true,
      "focus:outline-none focus:ring-[3px]": true,
      "border border-[#e2e1dc] dark:border-white/[0.12] hover:border-[#c9c8c2] dark:hover:border-white/25 focus:border-primary-light-500 focus:dark:border-primary-dark-500 focus:ring-primary-light-500/15 dark:focus:ring-primary-dark-500/20":
        !error,
      "border border-warn-light-500 dark:border-warn-dark-500 hover:border-warn-light-500 hover:dark:border-warn-dark-500 focus:border-warn-light-500 focus:dark:border-warn-dark-500 focus:ring-warn-light-500/15 dark:focus:ring-warn-dark-500/20":
        error,
      "pointer-events-none cursor-default bg-[#f4f3ef] dark:bg-white/[0.04] text-[#7c7b75] dark:text-[#8a8983] shadow-none":
        disabled,
    },
    roundnessClasses, // Apply the full roundness classes directly
  );

// Helper function to get default input roundness from theme
function getDefaultInputRoundness(): string {
  return getComponentRoundness("input");
}

export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(
  (
    {
      label,
      placeholder,
      defaultValue,
      suffix,
      required = false,
      error,
      disabled,
      success,
      onChange,
      onBlur,
      roundness,
      icon,
      ...props
    },
    ref,
  ) => {
    // Use theme-based roundness if not explicitly provided
    const actualRoundness = roundness || getDefaultInputRoundness();
    // Rightful ID fork: tie the message line to the field for screen readers.
    const messageId = useId();

    return (
      <label className="relative flex flex-col text-[13px] font-medium text-[#3a3936] dark:text-[#d3d2cb]">
        <span className={`mb-1.5 leading-4 ${error ? "text-warn-light-500 dark:text-warn-dark-500" : ""}`}>
          {label} {required && "*"}
        </span>
        <span className="relative flex w-full items-center">
          {icon && (
            <span
              className="pointer-events-none absolute left-3.5 z-10 flex items-center text-gray-400 dark:text-gray-500"
              aria-hidden="true"
            >
              {icon}
            </span>
          )}
          <input
            suppressHydrationWarning
            ref={ref}
            className={clsx(styles(!!error, !!disabled, actualRoundness), icon && "pl-11")}
            defaultValue={defaultValue}
            required={required}
            disabled={disabled}
            placeholder={placeholder}
            autoComplete={props.autoComplete ?? "off"}
            onChange={(e) => onChange && onChange(e)}
            onBlur={(e) => onBlur && onBlur(e)}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? messageId : undefined}
            {...props}
          />

          {suffix && (
            <span
              className={clsx(
                "absolute right-1.5 top-1/2 z-30 max-w-[55%] -translate-y-1/2 transform truncate bg-[#f4f3ef] px-2 py-1 text-[13px] font-medium text-[#56554f] dark:bg-white/[0.06] dark:text-[#b5b3ad]",
                // Extract just the roundness part for the suffix (no padding)
                actualRoundness.split(" ")[0], // Take only the first part (rounded-full, rounded-md, etc.)
              )}
            >
              @{suffix}
            </span>
          )}
        </span>

        {/* Rightful ID fork: the message line keeps its space so the form does
            not jump; an error gets an icon and may wrap onto more lines. */}
        <div
          id={messageId}
          className="mt-1 flex min-h-[18px] flex-row items-start gap-1.5 text-[12.5px] leading-[18px] font-normal text-warn-light-500 dark:text-warn-dark-500"
        >
          {error && <ExclamationCircleIcon className="mt-px h-4 w-4 shrink-0" aria-hidden="true" />}
          <span>{error ? error : " "}</span>
        </div>

        {success && (
          <div className="mt-1 flex flex-row items-center text-[13px] font-normal text-[#13694b] dark:text-[#4cc38a]">
            <CheckCircleIcon className="h-4 w-4" aria-hidden="true" />
            <span className="ml-1">{success}</span>
          </div>
        )}
      </label>
    );
  },
);
