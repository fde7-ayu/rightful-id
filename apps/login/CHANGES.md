# Rightful ID fork — changes to apps/login

Fork branch: `rightful-id-login` (base: zitadel/zitadel main, commit 84fdbfe
per the plan file; local clone may differ — check `git log -1`).

Per the plan (`../zitadel.md` §3): touch only components/styles/layout/theme/
locales/public. Keep every edit listed here so update-day merges stay small.

## Files changed / added

| File | Change | Why |
|---|---|---|
| `src/styles/globals.scss` | Added two `@use` lines at top: `./craft-science/tokens.css` and `./craft-science-skin.css` | Load Craft Science design system tokens and the Rightful ID skin. No existing rule modified. |
| `src/styles/craft-science/tokens.css` | NEW — verbatim copy of craft-science@f7ffde7 `tokens.css` | Craft Science design tokens (colors, spacing, radii, fonts, motion). Source repo: Rightful-labs/craft-science (private), local clone at `/home/dex/RightFulLabs/id/craft-science`. |
| `src/styles/craft-science/fonts/` | NEW — Geist + Geist Mono variable fonts + licenses, copied from craft-science repo | The design system's fonts. |
| `src/styles/craft-science-skin.css` | NEW — maps Craft Science palette onto Zitadel's `--theme-{light,dark}-{background,text,primary,warn,link}-*` variables; Geist typography; ink panel on the left at ≥768px; 8px radii on buttons/inputs | Applies the Craft Science look to the existing Zitadel login components without touching any component logic. |
| `locales/*.json` (all 15) | Replaced "Zitadel" with "Rightful ID" in string values only; i18n keys untouched | User-facing rebrand. Code references to keys stay intact. |
| `public/rightful-logo-light.svg` | NEW — Rightful ID logo (ink keyhole mark + "Rightful" / green "ID" wordmark) | Branding logo served via the org label policy (`logoUrl`). |
| `public/rightful-logo-dark.svg` | NEW — same mark, light-on-ink colors for dark theme | Dark-mode logo. |
| `public/favicon/` | Replaced favicon PNGs (16/32/180/192/512) + favicon.ico with the Rightful ID mark; `site.webmanifest` name → "Rightful ID", theme → #161615; originals kept in `public/favicon/zitadel-backup/` | Browser-tab branding. `default-tags.tsx` untouched — it only references file paths. |
| `public/favicon/rightful-mark.svg` | NEW — favicon source mark SVG | Regenerate PNGs with headless Chrome: `chrome --headless=new --screenshot=out.png --window-size=N,N file://.../rightful-mark.svg`. |

## What was NOT touched (per plan rules)

- No API-calling logic (`src/lib/` service files).
- No auth-flow state handling, no `proxy.ts`, no build config.
- No component `.tsx` changes yet — the skin is pure CSS so upstream
  component changes merge cleanly.
- No locale KEY renames — only string values, so upstream locale updates
  merge with at most trivial conflicts in the few rebranded sentences.
- `src/components/default-tags.tsx`, `src/helpers/colors.ts`, and all
  branding/logo rendering code untouched: the logo comes from the org label
  policy (data, not code).

## Branding set via data (no code) — survives upstream updates untouched

- Org label policy (org 404551224537450499): custom policy created via
  `POST /management/v1/policies/label` + `POST .../_activate`, Craft Science
  palette (light primary #13694b / bg #f4f3ef / font #161615; dark primary
  #4cc38a / bg #0c0c0b / font #ecebe6). Logos uploaded via
  `POST /assets/v1/org/policy/label/logo[/dark]` — the upload sets
  `logoUrl`/`logoUrlDark` on the policy automatically.
- NOTE: this skin CSS maps the theme variables, but `src/helpers/colors.ts`
  writes inline `--theme-*` styles from the branding response, which override
  `:root` CSS. So the label policy colors are what actually show; keep the
  policy in sync with the skin palette when either changes.
- Org renamed to "Rightful" (`PUT /management/v1/orgs/me`). Side effect:
  Zitadel's UpdateOrg derived a new primary domain `rightful.localhost` and
  removed `zitadel.localhost`. Login URLs using `?organization=` or the old
  domain must be re-checked after any org rename.

## Update-day notes

- On upstream update: re-copy `tokens.css` and fonts from the craft-science
  repo at the version we pin; re-check the skin's variable mapping against
  any renamed theme variables.
- The skin depends on Zitadel's `--theme-*` variable names (from
  `src/helpers/colors.ts` + tailwind config). If upstream renames them, the
  skin falls back to Craft Science defaults — verify visually after merges.

## Resolved during setup

- Login app raw-token env var: `ZITADEL_SERVICE_USER_TOKEN` works (verified 2026-12-19). This resolves plan §11 open item 1 — on Railway pass the login-client PAT as this secret env var, no token file needed.

## Design source

- Craft Science design system: `https://github.com/Rightful-labs/craft-science`
  (private; clone at `/home/dex/RightFulLabs/id/craft-science`, commit f7ffde7).
- Sign-in direction: `kit/sign-in/` in that repo — monochrome ink panel +
  white form column ("Split ink", approved 4 Dec 2026). Current skin is the
  first pass: token mapping + panel; a full SignInShell port is a later step.
