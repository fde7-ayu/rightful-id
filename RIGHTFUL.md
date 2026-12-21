# Rightful ID

Rightful ID is Rightful Labs' identity service: a modified version of
[ZITADEL](https://github.com/zitadel/zitadel) (upstream commit 84fdbfe, 16 Dec 2026),
rebranded and extended with a self-service account portal.

## One repo, three services

| Folder | Service | Public URL | Railway config |
|---|---|---|---|
| `apps/api` (with `cmd/`, `internal/`, `console/`, `proto/`) | Core API, OIDC/SAML issuer and Management Console | id.rightfulstack.com | `apps/api/railway.json` |
| `apps/login` | Sign-in app (ZITADEL Login v2, Next.js) | auth.rightfulstack.com | `apps/login/railway.json` |
| `apps/my` | My Account self-service portal (Next.js) | my.rightfulstack.com | `apps/my/railway.json` |
| `apps/mcp` | MCP server: developers' apps and roles inside one shared project, via an AI agent (not deployed yet) | Railway default `*.up.railway.app` domain (planned) | `apps/mcp/railway.json` |

All three are built from source on Railway. Nothing generated (gRPC stubs,
statik files, console bundle, `.next` output) is committed.

The services talk to each other over public HTTPS on their own domains, the
way they already run today:

- The core is configured with the login URLs (`ZITADEL_OIDC_DEFAULTLOGINURLV2`,
  `ZITADEL_OIDC_DEFAULTLOGOUTURLV2`, `ZITADEL_SAML_DEFAULTLOGINURLV2`,
  `ZITADEL_DEFAULTINSTANCE_FEATURES_LOGINV2_BASEURI`) pointing at
  auth.rightfulstack.com.
- The login app reaches the core through `ZITADEL_API_URL`, with any extra
  headers it needs set in `CUSTOM_REQUEST_HEADERS`.
- My Account is an ordinary OIDC client of the core.

No edge proxy is needed for this layout: each service has its own domain.

## Railway settings per service

| Setting | core | login | my |
|---|---|---|---|
| Source repo / branch | this repo, `main` | this repo, `main` | this repo, `main` |
| Root directory | *(empty)* | *(empty)* | `apps/my` |
| Config file path | `/apps/api/railway.json` | `/apps/login/railway.json` | `/apps/my/railway.json` |

Watch patterns in each config file mean a push only rebuilds the service whose
files changed.

## Database

The core uses the existing Postgres service. This repository adds no database
migrations: the Go code is the same ZITADEL version that already runs, with
text and branding changes only. `start-from-init` finds init and setup already
done and just starts. My Account no longer reads the database at all.

## Branding

- `brand/rightful-mark.svg`: the black R mark on a transparent background.
  `brand/render-icons.py` renders the PNG and ICO favicons from it (Pillow only).
- Login: `apps/login/src/styles/craft-science*`, `apps/login/src/components/auth/`.
- Console: `console/src/assets/brand/` (Craft Science skin, Geist fonts, logo,
  favicon), wired in through `console/angular.json` and `console/src/index.html`.
- My Account: `apps/my/src/app/globals.css` and `apps/my/public/`.

The logo shown inside the login and console for an organisation comes from the
instance's branding settings (stored in the database). Change it in the
console under Branding, not in this repository.

## Licence

The core is AGPL-3.0-only (see `LICENSE` and `LICENSING.md`); `apps/login`,
`packages/zitadel-client` and `packages/zitadel-proto` are MIT; `proto/` is
Apache-2.0. Files under `apps/my/` are new.

This is a modified version of ZITADEL, changed by Rightful Labs from December
2026 (branding, texts, sign-in and console styling, build files). Because the
core runs as a network service, AGPL section 13 asks that its users can get the
corresponding source of the version you run. Keep this repository, or a public
mirror of the deployed commit, available to them.

## Security notes

- `apps/my/SECURITY-CHANGES.md`: what was fixed in My Account and the
  deployment changes it needs.
- `apps/login/RIGHTFUL-SECURITY.md`: review of the sign-in app changes.
