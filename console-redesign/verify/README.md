# Console verification kit

Visual baseline + post-deploy verification for the RightFul redesign of the
embedded Zitadel Management Console.

## Files

| File | Purpose |
| --- | --- |
| `serve.mjs` | Dependency-free Node static server for the console static dir on `127.0.0.1:8123` with SPA fallback (`index.html` for unknown paths). Maps the app's `<base href="/ui/console/">` prefix into the static dir. |
| `baseline.js` | Puppeteer script: opens the local console, waits for network idle, screenshots the initial screen to `before.png` (full page), prints title, body text snippet, and top-level/structural element class names. |
| `verify-console.mjs` | Puppeteer script for AFTER deploy: opens `https://id.rightfulstack.com/ui/console/`, screenshots to `after.png`, prints title/body snippet, checks for remaining `ZITADEL` branding in visible text and whether `assets/brand/rightful-skin.css` is loaded. Exits `0` if no ZITADEL branding remains, `2` otherwise, `1` on script error. |
| `before.png` | Baseline screenshot (produced by `baseline.js`). |
| `after.png` | Post-deploy screenshot (produced by `verify-console.mjs`). |

## Prerequisites

- Node.js (any recent version; no npm installs needed)
- Chrome at `/usr/bin/google-chrome`
- `puppeteer-core` at `/home/dex/tmp/pptr/node_modules` (scripts fall back to
  that absolute path automatically)

## 1. Capture the BEFORE baseline (local static files)

```bash
cd /home/dex/RightFulLabs/id/local/console-redesign

# start the local server in the background (serves the current static dir)
node verify/serve.mjs > /tmp/console-serve.log 2>&1 &
SERVE_PID=$!

# sanity check
curl -sI http://127.0.0.1:8123/ | head -1

# capture baseline screenshot + DOM info -> verify/before.png
node verify/baseline.js

# stop the server when done
kill $SERVE_PID
```

## 2. Run AFTER deploy (live site)

```bash
cd /home/dex/RightFulLabs/id/local/console-redesign
node verify/verify-console.mjs
echo "exit code: $?"   # 0 = clean (no ZITADEL branding), 2 = branding still present
```

Optional: point it at a different URL, e.g.

```bash
node verify/verify-console.mjs https://id.rightfulstack.com/ui/console/auth/login
```

## Notes

- The static dir served by `serve.mjs` is
  `/home/dex/RightFulLabs/id/local/zitadel-core-wt/internal/api/ui/console/static/`
  (override with `STATIC_DIR=...`, port with `PORT=...`).
- **Server emulation:** the real Zitadel Go server synthesizes a few
  responses at runtime that are absent from the static dir; without them the
  Angular app cannot bootstrap. `serve.mjs` reproduces them locally (the
  static dir itself is never modified):
  - `/assets/environment.json` (both `/ui/console/` prefixed and root) —
    minimal env doc (`api`, `issuer`, `clientid`, ...).
  - `/.well-known/openid-configuration` — minimal OIDC discovery doc.
  - `/oauth/v2/jwks` — empty `{"keys": []}` JSON.
  - `/oauth/v2/authorize*` — `302` to the console's own unauthenticated
    landing screen (`/ui/console/signedout`), so an unauthenticated headless
    run settles on a stable screen instead of a redirect loop. The real login
    UI static build is not part of the console static dir.
- The page title is set at runtime by the Angular app, not only from
  `index.html`: after the redesign deploy the local baseline reports
  `Rightful ID • Console` while `index.html` still carries legacy `ZITADEL`
  meta tags (og/twitter/description), which the post-deploy check does not
  inspect (it only greps visible body text, per spec).
- `baseline.js` accepts an optional URL argument (default
  `http://127.0.0.1:8123/`), e.g. `node verify/baseline.js http://127.0.0.1:8123/ui/console/auth/login`.
- Both scripts wait for `networkidle2` plus a 2.5 s settle delay before
  screenshotting.