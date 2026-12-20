"use client";

// global-error replaces the root layout, so nothing the layout provides is available here:
// no NextIntlClientProvider (useTranslations and <Translated> would throw and hide the
// original error behind the built-in Next.js error page), no language and no global
// stylesheet. Keep it static and self-contained.
//
// Rightful ID fork: a small branded error card (R mark on a transparent background,
// Rightful ID wordmark) styled inline, light and dark via prefers-color-scheme.
const styles = `
  .rid-ge { min-height: 100dvh; margin: 0; display: flex; align-items: center; justify-content: center;
    padding: 24px; box-sizing: border-box; background: #f4f3ef; color: #161615;
    font-family: Geist, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; }
  .rid-ge__card { width: 100%; max-width: 420px; box-sizing: border-box; background: #ffffff;
    border: 1px solid rgba(22, 22, 21, 0.08); border-radius: 16px; padding: 32px;
    box-shadow: 0 1px 2px rgba(22, 22, 21, 0.04); }
  .rid-ge__brand { display: flex; align-items: center; gap: 10px; font-weight: 600; font-size: 16px;
    letter-spacing: -0.01em; margin-bottom: 28px; }
  .rid-ge__brand svg { width: 28px; height: 23px; fill: currentColor; }
  .rid-ge__id { color: #13694b; }
  .rid-ge h1 { font-size: 22px; line-height: 1.3; font-weight: 600; letter-spacing: -0.02em; margin: 0 0 8px; }
  .rid-ge p { margin: 0 0 24px; font-size: 14px; line-height: 1.5; color: #56554f; overflow-wrap: anywhere; }
  .rid-ge button { width: 100%; min-height: 44px; border: 0; border-radius: 10px; background: #161615;
    color: #ffffff; font: inherit; font-size: 15px; font-weight: 500; cursor: pointer; }
  .rid-ge button:hover { background: #2b2b29; }
  .rid-ge button:focus-visible { outline: 2px solid #13694b; outline-offset: 2px; }
  @media (prefers-color-scheme: dark) {
    .rid-ge { background: #0c0c0b; color: #ecebe6; }
    .rid-ge__card { background: #141413; border-color: rgba(236, 235, 230, 0.1); box-shadow: none; }
    .rid-ge__id { color: #4cc38a; }
    .rid-ge p { color: #b5b3ad; }
    .rid-ge button { background: #ecebe6; color: #0c0c0b; }
    .rid-ge button:hover { background: #ffffff; }
    .rid-ge button:focus-visible { outline-color: #4cc38a; }
  }
`;

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    // global-error must include html and body tags
    <html lang="en">
      <head>
        <title>Rightful ID</title>
        <style>{styles}</style>
      </head>
      <body className="rid-ge">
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
