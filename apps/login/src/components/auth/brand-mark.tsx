import { clsx } from "clsx";

const R_PATHS = [
  "M163 0H1013A472 472 0 0 1 1242 884L1600 1298H1425Q1287 1298 1197 1193L777 708H1013A236 236 0 0 0 1249 472A236 236 0 0 0 1013 236H507Q367 236 276 129Z",
  "M0 354H643Q783 354 874 459L987 590H517L1130 1298H960Q817 1298 726 1193Z",
];

/**
 * Rightful ID fork: the R mark as an inline SVG in currentColor, so it is ink
 * on light surfaces and paper on dark ones. It is always drawn straight on the
 * surface behind it, never on a white tile.
 */
export function RMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 1600 1298" className={clsx("shrink-0", className)} fill="currentColor" aria-hidden="true">
      <path d={R_PATHS[0]} />
      <path d={R_PATHS[1]} />
    </svg>
  );
}

/**
 * Rightful ID fork: horizontal brand lockup (mark + wordmark) used at the top
 * of the sign-in form. The stacked SVG lockups in /public are for favicons and
 * footers; this inline version scales cleanly inside the card.
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <span className={clsx("inline-flex items-center gap-2.5 text-[#161615] dark:text-[#ecebe6]", className)}>
      <RMark className="h-[22px] w-[27px]" />
      <span className="text-[17px] leading-none font-semibold tracking-[-0.02em]">
        Rightful <span className="text-[#13694b] dark:text-[#4cc38a]">ID</span>
      </span>
    </span>
  );
}
