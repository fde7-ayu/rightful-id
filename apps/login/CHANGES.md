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

## What was NOT touched (per plan rules)

- No API-calling logic (`src/lib/` service files).
- No auth-flow state handling, no `proxy.ts`, no build config.
- No component `.tsx` changes yet — the skin is pure CSS so upstream
  component changes merge cleanly.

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