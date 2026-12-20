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

## Local final testing — PASSED 2026-12-19

- Clean production build (`rm -rf .next` + `NEXT_OUTPUT_MODE=standalone next build`
  + `node checks/server-actions.mjs` allowlist 28/28) exit 0.
- Fresh image `rightful-login:local` (id fc59428e0de7, 233 MB) built from a
  clean context (Dockerfile + `.next/standalone` only). Container test green:
  `/ui/v2/login/ready` → 200, title "Welcome back!", E2E
  authorize→loginname→password→`callback?code=` PASS. Required runtime env:
  `ZITADEL_SERVICE_USER_TOKEN` + `ZITADEL_SESSION_COOKIE_SECRET` (server logs
  error and never goes ready without them).
- Locale JSON is inlined into server JS chunks by Turbopack — the standalone
  output does NOT need a separate `locales/` dir on disk.
- **Core hosted translations override fork locales** (merge order in
  `src/i18n/request.ts`: fallback < fork locale < hosted). Core defaults carry
  44 "Zitadel" strings. Register page showed "Create your Zitadel account"
  until the rebranded locale was uploaded via
  `PUT /v2/settings/hosted_login_translation` at instance AND org level
  (needs `iam.policy.write`). After upload: "Create your Rightful ID account".
  This must be repeated on every deployment — see runbook §8.

## Design source

- Craft Science design system: `https://github.com/Rightful-labs/craft-science`
  (private; clone at `/home/dex/RightFulLabs/id/craft-science`, commit f7ffde7).
- Sign-in direction: `kit/sign-in/` in that repo — monochrome ink panel +
  white form column ("Split ink", approved 4 Dec 2026). Current skin is the
  first pass: token mapping + panel; a full SignInShell port is a later step.

## Apple-ID-style sign-in shell (2026-12-19)

Full redesign of the sign-in experience per the mockup at
`local/brand-assets/design-reference-login.webp` (actually a PNG; the .webp
extension is mislabeled). Split-screen, dark-first, full viewport height.

### Files added

| File | Purpose |
|---|---|
| `src/components/auth/auth-shell.tsx` | The split-screen shell: LEFT ~52% near-black brand panel (`--auth-panel-black` #0a0a0a) with circuit pattern + `rightful-logo-dark.svg` pinned bottom-left; RIGHT dark content column, vertically centered, max-w 380px left-aligned. Mobile: single column, logo on top. Forces the `dark` class on its own subtree so all `dark:` utilities and `--theme-dark-*` variables apply regardless of system theme; brand colors still come from the label policy via ThemeWrapper. |
| `src/components/auth/circuit-pattern.tsx` | Hand-written subtle PCB/circuit SVG (right-angle traces + node dots), colored by new neutral vars `--auth-circuit-line` / `--auth-circuit-node`. |

### Files changed (presentation only)

| File | Change |
|---|---|
| `src/components/dynamic-theme.tsx` | Rewritten as a thin adapter: `DynamicTheme` now delegates to `AuthShell` (keeps ThemeWrapper for branding). Every `(login)` page gets the new shell without per-page edits; the two page unit tests that mock `dynamic-theme` are unaffected. The old NEXT_PUBLIC_THEME_LAYOUT side-by-side/card logic is gone. |
| `src/app/(login)/layout.tsx` | Full-bleed dark page (no centered card wrapper), language/theme switchers moved to a fixed bottom-right cluster; BackgroundWrapper kept for the optional NEXT_PUBLIC_THEME_BACKGROUND_IMAGE. |
| `src/styles/craft-science-skin.css` | Dark `--theme-dark-*` values now declared on `:root` too (SSR-safe; label policy inline styles still win). New neutral shell vars (`--auth-panel-black`, `--auth-panel-border`, `--auth-circuit-line`, `--auth-circuit-node`). `.auth-shell` scoped rules: left-aligned headings/paragraphs, Apple-style light-fill primary button (dark text), dark transparent inputs, outline IdP buttons. |
| `src/components/sign-in-with-idp.tsx` | "or sign in with" text replaced by the reference's centered "or" divider (new key `authShell.or` in en.json). |
| `src/components/idps/base-button.tsx` + `idps/sign-in-with-*.tsx` | IdP buttons: icon+label centered, icons shrunk 48px→20px boxes to match the reference. |
| `src/components/username-form.tsx` | Full-width Continue button, tighter spacing, muted register link. |
| `src/app/(login)/loginname/page.tsx` | Hero heading scale (30px), footer note ("Access is by invitation…", new key `loginname.footerNote`). en.json values rebranded: title "Sign in to Rightful ID", description "Use your work email…", label "Work email". |
| `src/app/(login)/error.tsx` | Replaced debug Boundary box with AuthShell + heading ("Something went wrong", new key `error.title`) + full-width Try Again. |
| `src/app/(login)/authenticator/set/page.tsx` | Session-expired early return wrapped in AuthShell so it keeps the shell. |

### Notes

- No server actions, allowlist, routing, redirect logic or next.config touched.
- No `/ui/v2/login/` hardcoded paths introduced; no visible "Zitadel" strings
  added (remaining matches are `@zitadel/*` import paths, internal style ids
  like `ZitadelCustomFont`, and locale KEYS whose VALUES are rebranded).
- Build prerequisite: workspace packages must be built first
  (`pnpm nx run @zitadel/proto:generate` + `pnpm nx run @zitadel/client:build`),
  then `NEXT_PUBLIC_BASE_PATH= pnpm run build` in apps/login.

## 2026-12-21 — redesign after the owner's admin references (branch ui/login2)

Style source: the owner's ten reference pictures (calm light admin look: soft
paper canvas, one white rounded panel, hairline borders, ink primary buttons,
soft pills). Style only; no names, logos or text copied.

| File | Change |
|---|---|
| `src/components/auth/auth-shell.tsx` | Split panel on desktop (form column + inset branded panel), one 480px card on tablets, edge-to-edge on phones (360px). Brand lockup on top, "Secured by Rightful ID" footer. |
| `src/components/auth/brand-panel.tsx` | NEW — branded side panel: status pill, R mark straight on the panel (never a white tile), wordmark, copy, hairline feature list. Replaces `dashboard-mockup.tsx` (removed). |
| `src/components/auth/brand-mark.tsx` | Adds `RMark` (currentColor); lockup uses it. |
| `src/styles/craft-science-skin.css` | Shell rewritten around `--auth-*` variables (light + dark): ink primary / hairline secondary buttons, button rows, `.auth-row` list rows, method icon chips, switcher pill, fade-up motion (off for reduced motion). |
| `src/components/input.tsx`, `alert.tsx`, `idps/base-button.tsx` | Calmer fields, inline errors with icon + `aria-invalid`/`aria-describedby`, error/info alert tints with `role`. |
| `session-item.tsx`, `session-clear-item.tsx`, `auth-methods.tsx`, `authentication-method-radio.tsx`, `user-avatar.tsx`, `self-service-menu.tsx`, `consent.tsx`, `totp-register.tsx`, `privacy-policy-checkboxes.tsx`, `language-switcher.tsx`, `(login)/accounts/page.tsx`, `(login)/layout.tsx` | Class-only restyles; TOTP URI row and policy checkboxes now fit 360px. |
| `zitadel-logo*.tsx`, `public/zitadel-logo-*.svg`, `public/logo/*` | Names kept, content is now the Rightful ID lockup / R mark. |
| `src/app/global-error.tsx` | Self-contained branded error card (no layout CSS available there). |
| `(login)/passkey/set/page.tsx` | Removed the link to the vendor's docs. |
| `locales/*.json` | New keys under `authShell` (all 15 languages); ar.json register description rebranded. No key renamed. |

## 2026-12-21 — AMOLED mode and a theme shared across Rightful ID apps (branch ui/login3)

Shared contract (identical in sign-in, My Account and console): modes
`system | light | dark | amoled`; choice in cookie `rid_theme` (Path=/, one
year, SameSite=Lax, Secure on https, `Domain=.rightfulstack.com` on that
domain) with localStorage `rid_theme` as fallback; read order cookie,
localStorage, old `cp-theme`, then system. `<html>` gets class `dark` for dark
and amoled, class `amoled` for amoled, `data-theme` = light|dark|amoled.

| File | Change |
|---|---|
| `src/lib/rid-theme.ts` | NEW — the contract: read/write cookie and storage, resolve, apply to `<html>`, and the before-paint init script. |
| `src/app/(login)/layout.tsx` | Inline init script in `<head>` (CSP already allows inline scripts; no nonce in this app). |
| `src/components/theme-provider.tsx` | next-themes now: themes light/dark/amoled, `attribute="data-theme"`, `storageKey="rid_theme"`, default system, org-forced theme via `forcedTheme`; `ThemeDomSync` sets the `dark`/`amoled` classes and picks up cookie changes from other apps when the tab comes back. |
| `src/components/theme-switch.tsx` | Four buttons: system, light, dark, AMOLED; `aria-pressed`; writes the shared cookie on a user choice. |
| `src/components/theme-wrapper.tsx`, `branding-context.tsx` | Org LIGHT/DARK is applied before paint and passed as forcedTheme, never stored as the user's choice; AUTO no longer resets the user's choice to system. |
| `src/styles/craft-science-skin.css`, `craft-science/tokens.css` | AMOLED palette (`:root.amoled`, `[data-theme="amoled"]`) over the dark rules, incl. the few Tailwind `dark:` classes with hard-coded greys. |
| `src/app/global-error.tsx` | Follows the saved mode (AMOLED included); system still uses prefers-color-scheme. |
| `src/components/layout-providers.tsx` | AMOLED counts as dark. |
