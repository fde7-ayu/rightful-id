"use client";

import { getComponentRoundness } from "@/lib/theme";
import { CheckCircleIcon } from "@heroicons/react/24/solid";
import { clsx } from "clsx";
import { ChangeEvent, DetailedHTMLProps, forwardRef, InputHTMLAttributes, ReactNode } from "react";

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

const styles = (error: boolean, disabled: boolean, roundnessClasses: string = "rounded-md") =>
  clsx(
    {
      "h-11 mb-[2px] px-3.5 bg-input-light-background dark:bg-input-dark-background transition-colors duration-300 grow": true,
      "border border-[#e4e3de] dark:border-white/15 hover:border-[#c2c1bb] dark:hover:border-white/30 focus:border-primary-light-500 focus:dark:border-primary-dark-500": true,
      "focus:outline-none focus:ring-[3px] focus:ring-primary-light-500/20 dark:focus:ring-primary-dark-500/25 text-base font-normal text-black dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500": true,
      "border border-warn-light-500 dark:border-warn-dark-500 hover:border-warn-light-500 hover:dark:border-warn-dark-500 focus:border-warn-light-500 focus:dark:border-warn-dark-500":
        error,
      "pointer-events-none text-gray-500 dark:text-gray-400 opacity-70 border border-[#e4e3de] dark:border-white/15 hover:border-[#c2c1bb] hover:dark:border-white/30 cursor-default":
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

    return (
      <label className="text-input-light-label dark:text-input-dark-label relative flex flex-col text-[13px] font-medium">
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
            {...props}
          />

          {suffix && (
            <span
              className={clsx(
                "bg-background-light-500 dark:bg-background-dark-500 absolute right-[3px] top-1/2 z-30 -translate-y-1/2 transform p-2",
                // Extract just the roundness part for the suffix (no padding)
                actualRoundness.split(" ")[0], // Take only the first part (rounded-full, rounded-md, etc.)
              )}
            >
              @{suffix}
            </span>
          )}
        </span>

        <div className="leading-14.5px h-14.5px text-12px font-normal text-warn-light-500 dark:text-warn-dark-500 flex flex-row items-center">
          <span>{error ? error : " "}</span>
        </div>

        {success && (
          <div className="text-md mt-1 flex flex-row items-center text-green-500">
            <CheckCircleIcon className="h-4 w-4" />
            <span className="ml-1">{success}</span>
          </div>
        )}
      </label>
    );
  },
);
