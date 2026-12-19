import { clsx } from "clsx";

/**
 * Rightful ID fork — horizontal brand lockup (mark + wordmark) used at the
 * top of the sign-in card. The stacked SVG lockups in /public are for
 * favours/footers; this inline version scales cleanly inside the card.
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <span className={clsx("inline-flex items-center gap-2.5", className)}>
      <svg viewBox="0 0 48 48" className="h-8 w-8 shrink-0 text-[#16161a] dark:text-[#ecebe6]" fill="none" aria-hidden="true">
        <rect x="2.5" y="2.5" width="43" height="43" rx="12" stroke="currentColor" strokeWidth="4" />
        <circle cx="24" cy="18.5" r="6.5" fill="currentColor" />
        <path d="M20.9 23.5 L18.2 37.5 L29.8 37.5 L27.1 23.5 Z" fill="currentColor" />
      </svg>
      <span className="text-lg font-semibold tracking-tight text-[#16161a] dark:text-[#ecebe6]">
        Rightful <span className="text-[#13694b] dark:text-[#4cc38a]">ID</span>
      </span>
    </span>
  );
}