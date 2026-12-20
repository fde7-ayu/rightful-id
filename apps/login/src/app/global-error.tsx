"use client";

import { RidThemeMode, readStoredRidTheme } from "@/lib/rid-theme";
import { useEffect, useState } from "react";

// global-error replaces the root layout, so nothing the layout provides is available here:
// no NextIntlClientProvider (useTranslations and <Translated> would throw and hide the
// original error behind the built-in Next.js error page), no language and no global
// stylesheet. Keep it static and self-contained.
//
// Rightful ID fork: a small branded error card (R mark on a transparent background,
// Rightful ID wordmark) styled inline. It follows the shared Rightful ID theme
// (rid_theme cookie / localStorage: light, dark, AMOLED black) and falls back to
// prefers-color-scheme for "system".
const styles = `
  .rid-ge { --ge-bg: #f4f3ef; --ge-card: #ffffff; --ge-border: rgba(22, 22, 21, 0.08);
    --ge-shadow: 0 1px 2px rgba(22, 22, 21, 0.04); --ge-text: #161615; --ge-muted: #56554f;
    --ge-accent: #13694b; --ge-ink: #161615; --ge-ink-hover: #2b2b29; --ge-on-ink: #ffffff; }
  @media (prefers-color-scheme: dark) {
    .rid-ge:not([data-rid-theme="light"]) { --ge-bg: #0c0c0b; --ge-card: #141413;
      --ge-border: rgba(236, 235, 230, 0.1); --ge-shadow: none; --ge-text: #ecebe6; --ge-muted: #b5b3ad;
      --ge-accent: #4cc38a; --ge-ink: #ecebe6; --ge-ink-hover: #ffffff; --ge-on-ink: #0c0c0b; color-scheme: dark; }
  }
  .rid-ge[data-rid-theme="dark"], .rid-ge[data-rid-theme="amoled"] { --ge-bg: #0c0c0b; --ge-card: #141413;
    --ge-border: rgba(236, 235, 230, 0.1); --ge-shadow: none; --ge-text: #ecebe6; --ge-muted: #b5b3ad;
    --ge-accent: #4cc38a; --ge-ink: #ecebe6; --ge-ink-hover: #ffffff; --ge-on-ink: #0c0c0b; color-scheme: dark; }
  .rid-ge[data-rid-theme="amoled"] { --ge-bg: #000000; --ge-card: #000000;
    --ge-border: rgba(255, 255, 255, 0.1); --ge-muted: #a3a29b; --ge-on-ink: #000000; }
  .rid-ge { min-height: 100dvh; margin: 0; display: flex; align-items: center; justify-content: center;
    padding: 24px; box-sizing: border-box; background: var(--ge-bg); color: var(--ge-text);
    font-family: Geist, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; }
  .rid-ge__card { width: 100%; max-width: 420px; box-sizing: border-box; background: var(--ge-card);
    border: 1px solid var(--ge-border); border-radius: 16px; padding: 32px;
    box-shadow: var(--ge-shadow); }
  .rid-ge__brand { display: flex; align-items: center; gap: 10px; font-weight: 600; font-size: 16px;
    letter-spacing: -0.01em; margin-bottom: 28px; }
  .rid-ge__brand svg { width: 28px; height: 23px; fill: currentColor; }
  .rid-ge__id { color: var(--ge-accent); }
  .rid-ge h1 { font-size: 22px; line-height: 1.3; font-weight: 600; letter-spacing: -0.02em; margin: 0 0 8px; }
  .rid-ge p { margin: 0 0 24px; font-size: 14px; line-height: 1.5; color: var(--ge-muted); overflow-wrap: anywhere; }
  .rid-ge button { width: 100%; min-height: 44px; border: 0; border-radius: 10px; background: var(--ge-ink);
    color: var(--ge-on-ink); font: inherit; font-size: 15px; font-weight: 500; cursor: pointer; }
  .rid-ge button:hover { background: var(--ge-ink-hover); }
  .rid-ge button:focus-visible { outline: 2px solid var(--ge-accent); outline-offset: 2px; }
`;

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  // The saved mode; "system" leaves the attribute off so the media query decides.
  const [themeMode, setThemeMode] = useState<RidThemeMode>("system");
  useEffect(() => {
    setThemeMode(readStoredRidTheme());
  }, []);

  return (
    // global-error must include html and body tags
    <html lang="en">
      <head>
        <title>Rightful ID</title>
        <style>{styles}</style>
      </head>
      <body className="rid-ge" data-rid-theme={themeMode === "system" ? undefined : themeMode}>
        <main className="rid-ge__card">
          <div className="rid-ge__brand">
            <svg viewBox="0 0 1600 1298" aria-hidden="true">
              <path d="M163 0H1013A472 472 0 0 1 1242 884L1600 1298H1425Q1287 1298 1197 1193L777 708H1013A236 236 0 0 0 1249 472A236 236 0 0 0 1013 236H507Q367 236 276 129Z" />
              <path d="M0 354H643Q783 354 874 459L987 590H517L1130 1298H960Q817 1298 726 1193Z" />
            </svg>
            <span>
              Rightful <span className="rid-ge__id">ID</span>
            </span>
          </div>
          <h1>Something went wrong</h1>
          <p role="alert">{error?.message}</p>
          <button type="button" onClick={() => reset()}>
            Try Again
          </button>
        </main>
      </body>
    </html>
  );
}
