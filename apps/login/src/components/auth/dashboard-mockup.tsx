/**
 * Rightful ID fork — cute, animated decorative panel shown on the right half of
 * the sign-in card. A friendly bobbing shield mascot with blinking eyes, soft
 * drifting gradient blobs, twinkling sparkles and floating feature chips.
 * Purely presentational: aria-hidden, no data, no interactivity. All motion is
 * defined in craft-science-skin.css and only runs under
 * prefers-reduced-motion: no-preference (it is switched off for "reduce").
 */
import { ReactNode } from "react";

/** Scattered twinkles: [top%, left%, size px, delay s]. */
const TWINKLES: Array<[string, string, number, number]> = [
  ["12%", "18%", 6, 0],
  ["22%", "78%", 5, 0.7],
  ["8%", "55%", 4, 1.4],
  ["38%", "8%", 5, 2.1],
  ["70%", "88%", 6, 0.4],
  ["84%", "22%", 4, 1.1],
  ["60%", "70%", 5, 1.8],
  ["30%", "38%", 4, 2.6],
];

function RMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 1600 1298" className={className} fill="currentColor" aria-hidden="true">
      <path d="M163 0H1013A472 472 0 0 1 1242 884L1600 1298H1425Q1287 1298 1197 1193L777 708H1013A236 236 0 0 0 1249 472A236 236 0 0 0 1013 236H507Q367 236 276 129Z" />
      <path d="M0 354H643Q783 354 874 459L987 590H517L1130 1298H960Q817 1298 726 1193Z" />
    </svg>
  );
}

/** Friendly shield mascot with a blinking face. */
function CuteShield() {
  return (
    <svg
      viewBox="0 0 120 132"
      className="h-36 w-36 drop-shadow-[0_20px_32px_rgba(19,105,75,0.35)] sm:h-40 sm:w-40"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="rfShield" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3bb287" />
          <stop offset="100%" stopColor="#13694b" />
        </linearGradient>
      </defs>
      {/* shield body */}
      <path
        d="M60 6 L102 21 C104.2 21.8 105.5 23.9 105.5 26 L105.5 62 C105.5 92 86 112 60 126 C34 112 14.5 92 14.5 62 L14.5 26 C14.5 23.9 15.8 21.8 18 21 Z"
        fill="url(#rfShield)"
      />
      {/* glossy top highlight */}
      <path
        d="M60 6 L102 21 C104.2 21.8 105.5 23.9 105.5 26 L105.5 35 C88 28.5 74 25 60 25 C46 25 32 28.5 14.5 35 L14.5 26 C14.5 23.9 15.8 21.8 18 21 Z"
        fill="#ffffff"
        opacity="0.16"
      />
      {/* blinking eyes */}
      <g className="auth-blink">
        <ellipse cx="45" cy="58" rx="7" ry="8.6" fill="#ffffff" />
        <ellipse cx="75" cy="58" rx="7" ry="8.6" fill="#ffffff" />
        <circle cx="46.6" cy="60" r="3.4" fill="#0a2b1f" />
        <circle cx="76.6" cy="60" r="3.4" fill="#0a2b1f" />
        <circle cx="47.8" cy="58.4" r="1.25" fill="#ffffff" />
        <circle cx="77.8" cy="58.4" r="1.25" fill="#ffffff" />
      </g>
      {/* rosy cheeks */}
      <ellipse cx="35" cy="72" rx="5.6" ry="3.6" fill="#ff9d8a" opacity="0.55" />
      <ellipse cx="85" cy="72" rx="5.6" ry="3.6" fill="#ff9d8a" opacity="0.55" />
      {/* smile */}
      <path d="M50 76 Q60 85 70 76" stroke="#0a2b1f" strokeWidth="3.6" strokeLinecap="round" fill="none" />
      {/* little R crest */}
      <g transform="translate(60 101) scale(0.014) translate(-800 -649)" opacity="0.92">
        <path
          d="M163 0H1013A472 472 0 0 1 1242 884L1600 1298H1425Q1287 1298 1197 1193L777 708H1013A236 236 0 0 0 1249 472A236 236 0 0 0 1013 236H507Q367 236 276 129Z"
          fill="#ffffff"
        />
        <path d="M0 354H643Q783 354 874 459L987 590H517L1130 1298H960Q817 1298 726 1193Z" fill="#ffffff" />
      </g>
    </svg>
  );
}

/** Small floating feature chip. */
function Chip({
  className,
  delay,
  icon,
  label,
}: {
  className: string;
  delay: string;
  icon: ReactNode;
  label: string;
}) {
  return (
    <div
      className={`auth-float absolute flex items-center gap-2 rounded-2xl border border-[#161615]/[0.06] bg-white/90 px-3 py-2 shadow-[0_12px_28px_-14px_rgba(22,22,21,0.35)] backdrop-blur dark:border-white/10 dark:bg-[#1a1a18]/90 ${className}`}
      style={{ animationDelay: delay }}
    >
      {icon}
      <span className="text-[11px] font-semibold text-[#161615] dark:text-[#ecebe6]">{label}</span>
    </div>
  );
}

export function DashboardMockup() {
  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
      {/* drifting gradient blobs */}
      <div className="auth-blob absolute -left-16 top-6 h-64 w-64 rounded-full bg-[#13694b]/[0.16] blur-3xl dark:bg-[#4cc38a]/10" />
      <div className="auth-blob-2 absolute -right-20 top-1/3 h-72 w-72 rounded-full bg-[#f2b98e]/30 blur-3xl dark:bg-[#4cc38a]/[0.08]" />
      <div className="auth-blob-3 absolute -bottom-10 left-1/4 h-56 w-56 rounded-full bg-[#b9a7f5]/30 blur-3xl dark:bg-[#7c6bd6]/[0.14]" />

      {/* twinkling sparkles */}
      {TWINKLES.map(([top, left, size, delay], i) => (
        <span
          key={i}
          className="auth-twinkle absolute rounded-full bg-[#13694b]/60 dark:bg-[#4cc38a]/70"
          style={{ top, left, width: size, height: size, animationDelay: `${delay}s` }}
        />
      ))}

      {/* soft halo + bobbing mascot */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <div className="absolute left-1/2 top-1/2 h-52 w-52 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#13694b]/[0.14] blur-2xl dark:bg-[#4cc38a]/10" />
        <div className="auth-bob relative">
          <CuteShield />
        </div>
      </div>

      {/* floating feature chips */}
      <Chip
        className="left-[5%] top-[13%]"
        delay="0s"
        label="Secure"
        icon={
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#13694b]/12 dark:bg-[#4cc38a]/15">
            <svg viewBox="0 0 24 24" className="h-3 w-3 text-[#13694b] dark:text-[#4cc38a]" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </span>
        }
      />
      <Chip
        className="right-[6%] top-[19%]"
        delay="0.9s"
        label="Private"
        icon={
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#f2b98e]/25 dark:bg-[#4cc38a]/15">
            <svg viewBox="0 0 24 24" className="h-3 w-3 text-[#c2703d] dark:text-[#e8a06b]" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <rect x="4" y="10" width="16" height="10" rx="2" />
              <path d="M8 10V7a4 4 0 0 1 8 0v3" />
            </svg>
          </span>
        }
      />
      <Chip
        className="bottom-[15%] left-[8%]"
        delay="1.6s"
        label="Fast"
        icon={
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#b9a7f5]/25 dark:bg-[#7c6bd6]/20">
            <svg viewBox="0 0 24 24" className="h-3 w-3 text-[#7c6bd6] dark:text-[#b9a7f5]" fill="currentColor">
              <path d="M13 2 4.5 13.5H11L9.5 22 19 9.5h-6.5L13 2Z" />
            </svg>
          </span>
        }
      />
      {/* floating R mark — on the transparent panel, no tile or box behind it */}
      <div className="auth-float-slow absolute right-[8%] bottom-[13%] flex items-center justify-center" style={{ animationDelay: "0.4s" }}>
        <RMark className="h-8 w-10 text-[#13694b] drop-shadow-[0_8px_14px_rgba(19,105,75,0.25)] dark:text-[#4cc38a] dark:drop-shadow-none" />
      </div>
    </div>
  );
}
