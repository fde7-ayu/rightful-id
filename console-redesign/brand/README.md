# Rightful ID — Console branding inject

Post-processing step that brands the built Zitadel Management Console static
files as **Rightful ID**. No Angular rebuild required.

## Contents

| File | Purpose |
|---|---|
| `inject.mjs` | The patcher (dependency-free, Node ≥ 18). |
| `favicon.ico`, `favicon-32x32.png`, `apple-touch-icon.png` | Black "R" mark `#161615` on transparent — byte-identical to the portal's set (rightful-my/public). Extra sizes (16/48/150/192/512 + `rightful-mark.svg`) come from the same R-mark generator. |
| `console-logo.svg` | Rightful ID logo, light-on-dark variant (adapted from the login app assets in `zitadel-fresh/public/rightful-logo-dark.svg`). |
| `inject-report.txt` | Written by `inject.mjs`: logo asset paths found in the JS bundles. |

## Usage

```sh
node inject.mjs <staticDir>
# e.g.
node inject.mjs ../zitadel-core-wt/internal/api/ui/console/static
```

What it does (idempotent — safe to re-run; prints every change):

1. copies `../skin/rightful-skin.css` → `<staticDir>/assets/brand/rightful-skin.css`
   (warns and skips if the skin css is not there yet)
2. copies `favicon.ico` + `console-logo.svg` → `<staticDir>/assets/brand/`
3. patches `<staticDir>/index.html`:
   - `<title>` → `Rightful ID • Console`
   - favicon `<link>` href → `./assets/brand/favicon.ico`
   - appends `<link rel="stylesheet" href="./assets/brand/rightful-skin.css">` before `</head>`
4. scans `chunk-*.js` / `main-*.js` for logo asset references and writes them to
   `inject-report.txt` — **JS bundles are never rewritten**.

## Known limitations / notes

- The console's `main-*.js` bundle rewrites the `#appFavicon` `<link>` href at
  runtime (theme-driven `iconUrl`/`iconUrlDark`, falling back to `favicon.ico`),
  so a runtime theme change can replace the static favicon. The static patch
  sets the initial favicon; see `inject-report.txt` for the detected note.
- Logo references currently found in the bundles (recorded, not patched):
  `./assets/images/zitadel-logo-solo-light.svg` and
  `./assets/images/zitadel-logo-solo-dark.svg` (in `chunk-AWSYB3PQ.js`,
  `chunk-YXJ2Q5J7.js`), plus `./assets/images/zitadel-logo-light.svg` /
  `zitadel-logo-dark.svg`. Replacing these visually is a skin-CSS job
  (`../skin/rightful-skin.css`), not a bundle rewrite.
- The skin css is expected at `../skin/rightful-skin.css` (sibling `skin/`
  directory owned by the skin workstream).