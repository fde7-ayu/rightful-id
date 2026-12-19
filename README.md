# Rightful ID — "My Account" portal

Small Next.js 16 app serving the user portal at `my.rightfulstack.com`.
Dark split-screen design matching the sign-in shell (near-black circuit-panel,
Rightful ID logos, accent green `#4cc38a`). No third-party OAuth SDKs — the
Authorization Code flow is hand-rolled with `fetch`.

## Routes

| Route       | Purpose                                              |
| ----------- | ---------------------------------------------------- |
| `/`         | Landing (logo + tagline + Sign in); redirects to `/account` if signed in |
| `/login`    | Starts OIDC flow → redirects to the issuer's authorize endpoint |
| `/callback` | Handles `?code=&state=`, exchanges code, sets session cookie |
| `/account`  | Profile (name, email, verified state) + sign out; redirects to `/login` without a session |
| `/logout`   | Clears the session cookie                            |
| `/ready`    | Healthcheck (200) for Railway                        |

## Environment

See `.env.example`. Required: `OIDC_CLIENT_ID`, `SESSION_SECRET`.
Optional with defaults: `OIDC_ISSUER` (https://id.rightfulstack.com),
`OIDC_REDIRECT_URI` (https://my.rightfulstack.com/callback), `PORT` (3000),
`OIDC_CLIENT_SECRET` (only for confidential clients).

## Build & run

```bash
pnpm install
pnpm run build          # standalone output in .next/standalone
node .next/standalone/server.js   # after copying .next/static and public into it
```

## Docker (Railway)

Multi-stage `node:22-alpine` build; runtime runs `.next/standalone/server.js`
on `$PORT` (default 3000) with a `/ready` healthcheck.
