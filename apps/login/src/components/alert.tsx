import { ExclamationCircleIcon, InformationCircleIcon } from "@heroicons/react/24/outline";
import { clsx } from "clsx";
import { ReactNode } from "react";

type Props = {
  children: ReactNode;
  type?: AlertType;
};

export enum AlertType {
  ALERT,
  INFO,
}

// Rightful ID fork: soft tinted panels in the Craft Science palette, readable
// in light and dark mode. ALERT (errors and blocking notices) uses the error
// tint, INFO a calm neutral tint. role="alert" / role="status" let screen
// readers announce a message that appears after an action.
const errorTone =
  "border-[#ebb3ac] bg-[#f8dad6]/60 text-[#8a1d15] dark:border-[#f47a6b]/30 dark:bg-[#f47a6b]/[0.10] dark:text-[#ebb3ac]";
const neutral =
  "border-[#161615]/10 bg-[#161615]/[0.03] text-[#3a3936] dark:border-white/10 dark:bg-white/[0.05] dark:text-[#d3d2cb]";

export function Alert({ children, type = AlertType.ALERT }: Props) {
  return (
    <div
      role={type === AlertType.ALERT ? "alert" : "status"}
      className={clsx("flex scroll-px-40 flex-row items-start gap-2.5 rounded-[10px] border px-3.5 py-3", {
        [errorTone]: type === AlertType.ALERT,
        [neutral]: type === AlertType.INFO,
      })}
    >
      {type === AlertType.ALERT && <ExclamationCircleIcon className="mt-px h-5 w-5 flex-shrink-0" aria-hidden="true" />}
      {type === AlertType.INFO && (
        <InformationCircleIcon
          className="mt-px h-5 w-5 flex-shrink-0 text-[#2a62b8] dark:text-[#8ab4f8]"
          aria-hidden="true"
        />
      )}
      <span className="w-full min-w-0 text-sm leading-5 [overflow-wrap:anywhere]">{children}</span>
    </div>
  );
}
