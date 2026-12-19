/**
 * Rightful ID fork — subtle circuit-board / PCB trace background for the
 * brand panel of the sign-in shell (see auth-shell.tsx and CHANGES.md).
 *
 * Hand-written SVG: thin grey traces with right-angle bends and small dots
 * at some nodes, rendered on the near-black panel. The colors come from the
 * neutral shell variables defined in craft-science-skin.css
 * (--auth-circuit-line / --auth-circuit-node) so the pattern stays subtle in
 * both themes without touching the label-policy brand palette.
 */
export function CircuitPattern() {
  return (
    <svg
      className="absolute inset-0 h-full w-full"
      viewBox="0 0 900 1200"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
      fill="none"
      data-testid="circuit-pattern"
    >
      <g stroke="var(--auth-circuit-line, rgba(236, 235, 230, 0.13))" strokeWidth="1.25" strokeLinecap="round">
        {/* long vertical traces */}
        <path d="M120 -20 V 1220" />
        <path d="M340 -20 V 560 Q 340 580 360 580 H 920" />
        <path d="M560 -20 V 1220" />
        <path d="M780 -20 V 420 Q 780 440 760 440 H -20" />
        {/* horizontal traces with right-angle bends */}
        <path d="M-20 180 H 240 Q 260 180 260 200 V 640 Q 260 660 280 660 H 920" />
        <path d="M-20 360 H 460 Q 480 360 480 380 V 900 Q 480 920 500 920 H 920" />
        <path d="M-20 760 H 160 Q 180 760 180 780 V 1080 Q 180 1100 200 1100 H 920" />
        <path d="M-20 980 H 620 Q 640 980 640 1000 V 1160 Q 640 1180 660 1180 H 920" />
        <path d="M-20 560 H 80 Q 100 560 100 540 V 240 Q 100 220 120 220" />
        <path d="M440 -20 V 120 Q 440 140 460 140 H 700 Q 720 140 720 160 V 300" />
        <path d="M660 620 V 760 Q 660 780 680 780 H 860 Q 880 780 880 800 V 1040" />
      </g>
      {/* node dots */}
      <g fill="var(--auth-circuit-node, rgba(236, 235, 230, 0.5))">
        <circle cx="260" cy="200" r="3.5" />
        <circle cx="340" cy="560" r="3.5" />
        <circle cx="480" cy="380" r="3.5" />
        <circle cx="180" cy="780" r="3.5" />
        <circle cx="640" cy="1000" r="3.5" />
        <circle cx="720" cy="160" r="3.5" />
        <circle cx="660" cy="760" r="3.5" />
        <circle cx="120" cy="220" r="3.5" />
        <circle cx="560" cy="920" r="3.5" />
        <circle cx="780" cy="440" r="3.5" />
        <circle cx="100" cy="540" r="3.5" />
        <circle cx="880" cy="800" r="3.5" />
      </g>
    </svg>
  );
}