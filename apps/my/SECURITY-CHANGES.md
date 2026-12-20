# Security changes — My Account (apps/my)

Review of the vibe-coded app, December 2026. Each item: was it real, what changed, what is left.

## 1. One admin token for every action

**Confirmed, and worse than reported.** All self-service calls used `ZITADEL_PAT`. The user id came from the session, but
some request values were put into the URL path unencoded: `passkeyId`, `tokenId`, `idpId`, `linkedUserId`,
`sessionId`. `fetch` normalises `../`, so a passkey id such as `../../<other-user-id>` turned
`DELETE /v2/users/<me>/passkeys/<id>` into `DELETE /v2/users/<other-user-id>`, run with the admin token. Any signed-in
user could delete any user. `DELETE /api/me/sessions` also ended any session id with the admin token, without an owner
check.

**Changed:**
- `src/lib/zitadel.ts` now calls ZITADEL with the **user's own access token**. ZITADEL decides: the v2 user service allows a
  caller without admin rights to act only on their own id (`checkPermissionOnUser`, `allowSelfManagement`), and the auth
  API (`/auth/v1/users/me/...`) takes the user from the token. Checked in this repo for: profile, password (with current
  password), email, phone, TOTP, OTP email/SMS, recovery codes, passkeys, IdP links, sessions (list and end own),
  passwordless links, change history, metadata read, memberships, role assignments.
- Every path segment goes through `seg()`: refuses `/`, `\`, `?`, `#`, `%`, `.` and `..`, then URL-encodes.
- `src/lib/zitadel-admin.ts` is the only place that uses `ZITADEL_PAT`. It does what ZITADEL does not let a normal user do
  on themselves: write the avatar metadata (needs `user.write`), delete the account (needs `user.self.delete`), read the
  login IdP catalog (`policy.read`) and list apps of the user's projects (`project.app.read`). Each user-related function
  takes the verified session and uses `session.sub`; project ids come from the user's own token.

**Left:** the PAT is still powerful. Give its service user the smallest role that covers these four calls (see setup).

## 2. Account delete with only the cookie

**Confirmed.** Changed: delete needs a sign-in at the IdP **within the last 5 minutes**. `/login?reauth=1` sends
`prompt=login` and `max_age=0`; the callback stores `auth_time` from the verified ID token. Without a recent sign-in the
API answers `403 reauth_required`; the page asks the user, sends them through sign-in and back to the same page, and they
click again. The same check now guards: email change, phone change and removal, removing TOTP / OTP / passkeys /
passwordless methods, generating or removing recovery codes, creating passwordless links, unlinking an IdP. Password change
already needs the current password. If ZITADEL leaves out `auth_time` on a forced sign-in, the token's `iat` is used.

## 3. Session cookie signed, not encrypted

**Confirmed.** Changed: AES-256-GCM, key from `SESSION_SECRET` with HKDF-SHA256, cookie name bound as AAD. HttpOnly,
Secure (production), SameSite=Lax, path `/`, lifetime = token lifetime, at most 12 hours. A missing or short
(< 32 characters) `SESSION_SECRET` refuses all sessions (sign-in fails closed and logs why). The app still starts, so
`/ready` stays green: watch the logs after deploy. All existing sessions become invalid; users sign in once more.

## 4. Roles read from ZITADEL's Postgres

**Confirmed.** Changed: roles come from the auth API with the user's token (`/auth/v1/memberships/me/_search`,
`/auth/v1/usergrants/me/_search`). `pg`, `@types/pg`, `src/lib/db.ts` and `DATABASE_URL` are gone. Bug fixed on the way:
the old code read project **administrator** memberships and labelled them as project roles; normal role assignments
(user grants) were not shown at all, and apps were listed only for project administrators. Apps are now listed for every
project the user has a role in, through the v2 application service with the admin token.

## 5. Other checks

| Check | Finding | Change |
|---|---|---|
| CSRF | No check; SameSite=Lax does not stop sibling subdomains | Non-GET `/api/me/*` needs `Origin` = portal origin (or `Sec-Fetch-Site: same-origin`) |
| OIDC state / nonce / PKCE | State only; no nonce, no PKCE, ID token never verified | PKCE S256, nonce, ID token signature (JWKS: RS256/ES256/EdDSA), iss, aud, azp, exp, nonce; userinfo `sub` must match |
| Open redirects | `/login?redirect=` was origin-checked | Now only a path on this portal, never `/login`, `/callback`, `/logout`; stored inside the encrypted state cookie |
| `APP_LAUNCH_OVERRIDES` / redirect URIs | Any string became a link | Only absolute http(s) URLs are used |
| Avatar upload | Checked only a prefix and the base64 length | Strict base64, decoded size ≤ 300 KB, JPEG/PNG/WebP magic bytes |
| Error leaks | ZITADEL error text logged and matched; error page showed raw message; IdP `error` passed through | Clients get short codes only; error page shows a reference id only |
| Security headers | None | CSP (`frame-ancestors 'none'`, `object-src 'none'`, `form-action 'self'`), X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy, COOP, HSTS, `no-store` on `/account` |
| Other bugs | Email/phone verify sent `code` instead of `verificationCode`; failed sign-in looped between `/` and `/login` | Fixed |

CSP still allows `'unsafe-inline'` scripts (Next.js bootstrap and the theme script). A nonce-based CSP needs middleware.

## Deployment changes

- **Remove:** `DATABASE_URL`.
- **Check:** `SESSION_SECRET` is at least 32 random characters (rotate it anyway, since the format changed).
- **Keep:** `OIDC_CLIENT_ID`, `OIDC_CLIENT_SECRET`, `OIDC_ISSUER`, `OIDC_REDIRECT_URI`, `ZITADEL_PAT`, `APP_LAUNCH_OVERRIDES`.
- **Optional new:** `ZITADEL_CORE_URL` (API base, defaults to `OIDC_ISSUER`).
- `.env.example` could not be updated here (file access is blocked in this environment); remove `DATABASE_URL` from it.

## ZITADEL setup needed

1. The My Account OIDC app must allow the **Authorization Code** flow with **PKCE** (it already uses code flow; a
   confidential client with a secret also works with PKCE).
2. The app requests `openid profile email urn:zitadel:iam:org:project:id:zitadel:aud`. No app setting is needed for this
   scope, but the user's access token must be accepted by the API (bearer or JWT token type both work).
3. `post_logout_redirect_uri` `https://my.rightfulstack.com/` must stay registered.
4. Service user behind `ZITADEL_PAT`: needs `user.write`, `user.delete` and `project.app.read` (all in the instance role
   `IAM_USER_MANAGER`, checked in `cmd/defaults.yaml`) and, for provider branding only, `policy.read` (for example
   `IAM_OWNER_VIEWER`; without it the Connections page falls back to the link's own name). Avoid `IAM_OWNER`.
5. Optional: to let users delete themselves without the PAT, grant `ORG_USER_SELF_MANAGER` and switch `deleteAccount` to
   `DELETE /auth/v1/users/me`.

## Not verified

No npm registry or Docker Hub access in the review environment, so `pnpm install`, `next build` and `docker build` were not
run. Checked instead: TypeScript strict check of `src/` against stub types, and unit tests of the session crypto,
`safeReturnTo`, ID token checks (good token, bad nonce/aud/iss/exp/signature/kid, `alg: none`) and the authorize URL
(24/24 pass). Not tested against a live ZITADEL: the user-token calls, the connect-JSON call to
`/zitadel.application.v2.ApplicationService/ListApplications`, and `prompt=login` + `auth_time` behaviour in the v2 login.
Run the build and a manual sign-in test before deploying. `pnpm-lock.yaml` was edited by hand to drop `pg`; run
`pnpm install` once to confirm `--frozen-lockfile` accepts it.
