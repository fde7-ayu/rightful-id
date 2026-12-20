import { ExclamationTriangleIcon, InformationCircleIcon } from "@heroicons/react/24/outline";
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

// Rightful ID fork: Craft Science warning / neutral tones with readable
// contrast in light and dark mode (the upstream amber text on a pale amber
// fill was hard to read).
const yellow =
  "border-[#e2c48a] bg-[#f5e4c3]/70 text-[#6a4100] dark:border-[#e9b04a]/35 dark:bg-[#e9b04a]/[0.12] dark:text-[#f2cb85]";
// const red =
//   "border-red-600/40 dark:border-red-500/20 bg-red-200/30 text-red-600 dark:bg-red-700/20 dark:text-red-200";
const neutral =
  "border-[#161615]/10 bg-[#161615]/[0.04] text-[#3a3936] dark:border-white/10 dark:bg-white/[0.06] dark:text-[#d3d2cb]";

export function Alert({ children, type = AlertType.ALERT }: Props) {
  return (
    <div
      className={clsx("flex scroll-px-40 flex-row items-start gap-2.5 rounded-lg border px-3 py-2.5", {
        [yellow]: type === AlertType.ALERT,
        [neutral]: type === AlertType.INFO,
      })}
    >
      {type === AlertType.ALERT && <ExclamationTriangleIcon className="mt-px h-5 w-5 flex-shrink-0" aria-hidden="true" />}
      {type === AlertType.INFO && <InformationCircleIcon className="mt-px h-5 w-5 flex-shrink-0" aria-hidden="true" />}
      <span className="w-full min-w-0 text-sm leading-5 [overflow-wrap:anywhere]">{children}</span>
    </div>
  );
}
