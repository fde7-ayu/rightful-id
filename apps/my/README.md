# Rightful ID — "My Account" portal

Small Next.js 16 app serving the user portal at `my.rightfulstack.com`.
Styled with Craft Science tokens (Geist, green accent, light and dark), the
same as the sign-in app. No third-party OAuth SDKs — the Authorization Code
flow (PKCE, state, nonce, verified ID token) is hand-rolled with `fetch` and
`node:crypto`. See `SECURITY-CHANGES.md` for the security model.

## Routes

| Route       | Purpose                                              |
| ----------- | ---------------------------------------------------- |
| `/`         | Sends you to sign-in (or `/account`); shows the reason when sign-in failed |
| `/login`    | Starts OIDC flow (`?redirect=/path`, `?reauth=1` forces a fresh sign-in) |
| `/callback` | Checks state, exchanges code with PKCE, verifies the ID token, sets the session |
| `/account/*` | Profile, security, access and roles, connections, activity |
| `/api/me/*` | Self-service API used by the pages (session cookie + same-origin only) |
| `/logout`   | Clears the session and ends the IdP session          |
| `/ready`    | Healthcheck (200) for Railway                        |

## Environment

Required: `OIDC_CLIENT_ID`, `SESSION_SECRET` (32+ random characters).
Optional with defaults: `OIDC_ISSUER` (https://id.rightfulstack.com),
`OIDC_REDIRECT_URI` (https://my.rightfulstack.com/callback), `PORT` (3000),
`OIDC_CLIENT_SECRET` (only for confidential clients), `ZITADEL_CORE_URL`
(defaults to the issuer).
`ZITADEL_PAT` (service user) is used only for avatar upload, account delete,
the provider catalog and the app launcher (`src/lib/zitadel-admin.ts`).
`APP_LAUNCH_OVERRIDES` (JSON, app name or client id to http(s) URL) is optional.
`DATABASE_URL` is no longer used.

## Build & run

```bash
pnpm install
pnpm run build          # standalone output in .next/standalone
node .next/standalone/server.js   # after copying .next/static and public into it
```

## Docker (Railway)

Multi-stage `node:22-alpine` build; runtime runs `.next/standalone/server.js`
on `$PORT` (default 3000) with a `/ready` healthcheck.
