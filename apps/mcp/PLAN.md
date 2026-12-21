# Rightful ID MCP server: plan

Goal: about 200 developers should be able to set up sign-in and roles for their
apps from their own AI agent (Claude Code, Cursor, and other MCP clients),
without an admin adding each app by hand. The agent creates the project, the
app, the redirect URIs and the roles in Rightful ID, and gets back the client ID,
any secret, and the steps to connect.

## 1. How developers sign in to the MCP server

Rightful ID itself is the OAuth server. The MCP server only checks tokens.

- This ZITADEL version already supports OAuth Dynamic Client Registration
  (RFC 7591) with an "open" mode written for MCP clients
  (`internal/api/oidc/client_registration.go`). Turning it on is an instance
  setting: Settings > Security > dynamic client registration, `enabled` and
  `allow_unauthenticated`. No code change in the core.
- The MCP server publishes Protected Resource Metadata (RFC 9728) at
  `/.well-known/oauth-protected-resource` and answers `401` with
  `WWW-Authenticate: Bearer resource_metadata=..., scope=...`.
- The scopes it asks for are `openid profile email offline_access` and
  `urn:zitadel:iam:org:project:id:<MCP project id>:aud`. The last one puts the
  MCP project in the token's audience. (The scope name is a fixed protocol
  string of the engine; users never see it.)
- The MCP server checks every token with Rightful ID's introspection endpoint,
  using its own API app's credentials. Introspection only says `active` when the
  token's audience holds the MCP project, so a token made for another app is
  refused. Results are cached for at most 60 seconds, so a revoked token stops
  working within a minute.
- Who may use it: users of the organisations listed in `ALLOWED_ORG_IDS`, and,
  if `REQUIRED_ROLE` is set, only users who hold that role on the MCP project.

The developer's experience: add `https://<railway default domain>/mcp` (the
service's own `*.up.railway.app` address; no custom domain for now) to their
agent, a browser opens the Rightful ID sign-in, done. Every action is tied to
that person.

## 2. How the MCP server changes Rightful ID

- It acts through one service account (machine user) with a JSON key, never the
  database, never the My Account admin token.
- All developer projects live in a dedicated organisation, "Rightful Apps".
  The service account is ORG_OWNER of that organisation only. It has no rights
  in the main organisation or on the instance. If the MCP server is ever
  compromised, the damage is limited to the developer apps.
  (Why not a narrower role: in ZITADEL only ORG_OWNER can write apps and roles
  at organisation level; ORG_PROJECT_CREATOR can create a project but cannot add
  an app to it afterwards.)
- Users from the main organisation sign in to these apps as normal; a direct
  role assignment on a project only needs the project's own organisation.
- Ownership is stored in Rightful ID itself, not in a new database: when a
  developer creates a project, the server makes them a PROJECT_OWNER
  administrator of it. Every later tool call checks that the caller is
  PROJECT_OWNER of that project. Owners can add co-owners. Owners also see their
  projects in the console.
- APIs used (all public, versioned): `ProjectService` v2, `ApplicationService`
  v2, `AuthorizationService` v2, `InternalPermissionService` v2 (connect/JSON
  over HTTPS), and `management/v1 GetUserByLoginNameGlobal` to find a user by
  login name or email.

## 3. Tools

| Tool | What it does |
|---|---|
| `whoami` | Who you are signed in as, your limits |
| `create_project` | New project in Rightful Apps, you become its owner |
| `list_my_projects` | Projects you own |
| `get_project` | Apps, redirect URIs, roles of one of your projects |
| `add_app` | OIDC app (web, spa, native) or API app, with redirect URIs; returns client ID, secret once (web/api only), issuer and next steps |
| `update_redirect_uris` | Add or remove redirect / post-logout URIs |
| `rotate_client_secret` | New secret for a web or API app (old one stops working) |
| `create_roles` | Add one or more roles to a project |
| `list_roles` | Roles of a project |
| `assign_roles` | Give a user roles on your project (by email, login name or user ID) |
| `revoke_roles` | Take roles away from a user |
| `list_role_assignments` | Who has which role on your project |
| `add_project_owner` | Make a colleague co-owner |
| `get_connect_guide` | Steps and code for Next.js, Node/Express, React SPA, Python, Go, or an API that checks tokens |

Deliberately left out: deleting projects or apps, deactivating projects,
anything at instance or organisation level (login policy, branding, IdPs,
users), project grants to other organisations, SAML apps. Those stay with an
admin in the console.

## 4. Security rules in the code

- Every tool checks ownership before acting, and only on projects in the
  Rightful Apps organisation.
- Client secrets are returned once, only in the reply to the person who asked,
  and never logged or stored by the MCP server. Note: the secret passes through
  the developer's AI agent. The reply says to put it in a secret manager; SPAs
  and native apps get no secret at all (PKCE). If that is not acceptable for a
  team, they can rotate the secret themselves in the console afterwards.
- Redirect URIs: `https` only, except `http://localhost` / `127.0.0.1` when the
  app is created in development mode, and custom schemes for native apps. No
  wildcards, no fragments, no `javascript:` or `data:` schemes.
- Limits: at most `MAX_PROJECTS_PER_USER` projects per owner (default 20), and a
  per-user rate limit on write tools (default 30 a minute).
- Audit log: one JSON line per tool call on stdout (Railway logs): time, user
  ID, email, org, client ID, tool, project and app IDs, result, error. Secrets
  and tokens are never written. Rightful ID's own event log records the change
  too, under the service account.
- HTTP: only `POST /mcp`; `Origin` checked against `ALLOWED_ORIGINS` when a
  browser sends one; 1 MB body limit; no cookies; no CORS for other sites.
- No dependencies: plain Node 24 with built-in TypeScript type stripping, so
  nothing from npm runs in production.

## 5. MCP protocol support

Serves both the current protocol (2026-07-28: no handshake, `server/discover`,
version in every request) and older clients that start with `initialize`
(2025-11-25, 2025-06-18, 2025-03-26). Stateless: no sessions, plain JSON
responses.

## 6. Setup steps (need Ayu's yes; nothing done yet)

1. Console: create organisation "Rightful Apps".
2. In it: service account `rightful-mcp`, made ORG_OWNER of Rightful Apps; add a
   JSON key.
3. In it: project "Rightful ID MCP" (role assertion on, optional role
   `developer`), with an API app "mcp-server" using basic auth. Its client ID and
   secret go to the MCP server for introspection.
4. Instance Settings > Security: turn on dynamic client registration and allow
   unauthenticated registration. Side effect: any MCP client can register itself
   as a public client in the default organisation (in a project the engine
   names "ZITADEL DCR"). Registration alone gives no access; users still have to
   sign in.
5. Railway: new service `mcp` from this repo, root directory `apps/mcp`,
   variables from `.env.example`. Use Railway's default `*.up.railway.app`
   domain (Ayu, 21 Dec); set `MCP_PUBLIC_URL` to it.

## 7. Open points

- The developer org restriction: which organisation IDs count as "our
  developers" (`ALLOWED_ORG_IDS`).
- Whether to require the `developer` role (one more step per person, or a bulk
  grant) or let everyone in the allowed organisations use it.
- Nothing was built or run against the live instance; tests use a fake
  Rightful ID.

## 8. If only Ayu's agent holds the connector (21 Dec)

Ayu plans to add this MCP server to their own agent only, and developers ask
that agent for a project (name, description, URLs) and get back the project
and secret. With the design above that means:

- Every call is signed in as Ayu, so Ayu owns every project. The per-developer
  ownership check then protects nothing between developers: anyone who can talk
  to Ayu's agent can, through it, read, change, rotate secrets of or grant roles
  on any project.
- The audit log shows Ayu, not the developer who asked.
- Developers don't become owners, so they can't manage their project in the
  console themselves; every later change goes through Ayu's agent.
- `MAX_PROJECTS_PER_USER` (20) and the write rate limit apply to Ayu alone and
  would block the 200 developers quickly.
- Client secrets pass through Ayu's agent, which decides who receives them.

Proposed "operator mode" if this is the setup (not built yet):

- `OPERATOR_USER_IDS`: Ayu's user ID. An operator may act on every project in
  Rightful Apps, and write tools require an `on_behalf_of` argument with the
  developer's login name or email.
- The server looks that developer up in Rightful ID, makes them PROJECT_OWNER
  of the new project (so they can also use the console or their own agent
  later), and writes both names to the audit log.
- Project limits count per developer (`on_behalf_of`), not per operator; the
  operator gets its own, higher rate limit.
- Weak point: the server can't check that the person talking to Ayu's agent
  really is the developer named; it trusts the agent. If the agent runs in
  Slack, it should pass the Slack user's verified email, not a typed name.

The per-developer setup (each developer adds the server to their own agent)
needs none of this and keeps each person's projects apart; both can run side
by side.
