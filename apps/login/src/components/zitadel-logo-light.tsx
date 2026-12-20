import { FC } from "react";

/**
 * Rightful ID fork: the upstream name is kept so imports stay stable, but the
 * component draws the Rightful R mark on a transparent background.
 */
export const ZitadelLogoLight: FC = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    height="100%"
    width="100%"
    viewBox="0 0 1600 1298"
    fill="#ecebe6"
    role="img"
    aria-label="Rightful ID"
  >
    <path d="M163 0H1013A472 472 0 0 1 1242 884L1600 1298H1425Q1287 1298 1197 1193L777 708H1013A236 236 0 0 0 1249 472A236 236 0 0 0 1013 236H507Q367 236 276 129Z" />
    <path d="M0 354H643Q783 354 874 459L987 590H517L1130 1298H960Q817 1298 726 1193Z" />
  </svg>
);
