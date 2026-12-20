# Rightful ID login: security review of the fork changes

Scope: only what the Rightful ID fork changed in `apps/login` compared with
upstream ZITADEL (`git diff d92d9df2 HEAD -- apps/login`). Upstream code was
not reviewed. This was a static review: no build or test run was possible on
the review machine.

## Result

No exploitable issue was found in the fork changes. Two small hardening
changes were made. Details below.

## What was checked

| Area | Finding |
|---|---|
| Sign-in form moved to `/` (`(login)/page.tsx`) | Same code as the upstream `/loginname` page. It reads `requestId`, `loginName`, `organization`, `orgDomain` and `submit` from the query string and passes them to the same `UsernameForm` and `SignInWithIdp`. All checks on these values are still done server-side by the server actions (`sendLoginname`, IdP start), which were not changed. OK. |
| `/loginname` compatibility redirect (`(login)/loginname/page.tsx`) | Redirects to the fixed path `/` and only copies the query string. Nothing in the request can choose the target, so it is not an open redirect. **Hardened:** repeated query keys were joined into one comma-separated value (`String(["a","b"])`); they are now kept as repeated keys. |
| `flow-initiation.ts` (OIDC and SAML entry) | Only the target path changed from `/loginname` to `/`. `requestId` is still set the same way, and no validation, session lookup or prompt handling was removed. OK. |
| `client-utils.ts` `isAllowedPostErrorRedirectUrl` | Still an exact-match allowlist (`/`, `/loginname`, `/idp`). Adding `/` does not allow external or protocol-relative URLs. OK. |
| Unsafe HTML | No `dangerouslySetInnerHTML`, `innerHTML` or HTML in translation strings was added. Translations are rendered as text. OK. |
| External resources | Geist fonts are self-hosted (`src/styles/craft-science/fonts`). The brand mark and the decorative panel are inline SVG. No CDN, external image or script was added. **Hardened:** the unused upstream `next/font/google` (Lato) import was removed from `(login)/layout.tsx`. The skin forces Geist, so Lato was never shown, but it made every build download fonts from Google and preloaded an unused font file. |
| `theme-wrapper.tsx` | The fork stopped calling `setTheme()` (branding colours from the label policy). This is a design choice, not a security change. The custom font code (URL parsed with `new URL`, served under the CSP `font-src`) is unchanged upstream code. |
| `error.tsx` | Shows `error.message`, as upstream did. Next.js replaces server error messages with a digest in production, so no server detail is shown. OK. |
| CSP (`src/lib/server/csp.ts`, `src/proxy.ts`) | Not changed by the fork. Inline `style` attributes used by the decorative panel are allowed by the existing `style-src 'unsafe-inline'`. |

## Notes, not fixed

- The healthcheck in `Dockerfile` now probes `/ready`. This only works when
  the image is built with an empty `NEXT_PUBLIC_BASE_PATH`. It is an
  operations point, not a security one.
- `sign-in-with-google.tsx` always shows "Sign in with Google" and ignores the
  IdP name. With two Google IdPs (for example two tenants) users cannot tell
  them apart. Not a security issue; change it if you add a second Google IdP.
- The favicon and manifest paths are root-relative (`/favicon/...`), so they
  also assume an empty base path.
