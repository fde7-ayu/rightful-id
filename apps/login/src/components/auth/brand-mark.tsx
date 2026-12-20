import { clsx } from "clsx";

/**
 * Rightful ID fork — horizontal brand lockup (mark + wordmark) used at the
 * top of the sign-in card. The stacked SVG lockups in /public are for
 * favicons/footers; this inline version scales cleanly inside the card.
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <span className={clsx("inline-flex items-center gap-2.5", className)}>
      <svg
        viewBox="0 0 1600 1298"
        className="h-7 w-[2.15rem] shrink-0 text-[#161615] dark:text-[#ecebe6]"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M163 0H1013A472 472 0 0 1 1242 884L1600 1298H1425Q1287 1298 1197 1193L777 708H1013A236 236 0 0 0 1249 472A236 236 0 0 0 1013 236H507Q367 236 276 129Z" />
        <path d="M0 354H643Q783 354 874 459L987 590H517L1130 1298H960Q817 1298 726 1193Z" />
      </svg>
      <span className="text-lg font-semibold tracking-tight text-[#161615] dark:text-[#ecebe6]">
        Rightful <span className="text-[#13694b] dark:text-[#4cc38a]">ID</span>
      </span>
    </span>
  );
}