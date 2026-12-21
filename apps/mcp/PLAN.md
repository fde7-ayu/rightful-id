# Rightful ID MCP server: plan (v2, 21 Dec 2026)

Goal: about 200 developers get sign-in and roles for their apps without an
admin adding each app by hand. They ask Ayu's AI agent (which holds this MCP
connector), and the agent creates the app's client, redirect URIs and roles in
Rightful ID and returns the client ID, the secret (once) and connect steps.

Changes from v1 (Ayu, 21 Dec): no new organisation; everything is created inside
ONE existing project in the Rightful Labs organisation (Ayu named it as
something like "Asset Stack"; the exact name and ID still need confirming), with
project-level access only; Ayu's agent is the only client, acting for each
developer ("operator mode"); Railway's default domain, no custom domain.

## 1. Where things live: spaces inside the shared project

Rightful ID roles are per project, so each developer's app gets a "space"
inside the shared project, named by a short ID such as `billing`:

| Thing | Stored in Rightful ID as |
|---|---|
| Space `billing` | role `billing:_owner`, display name = the space's name, group `space:billing` |
| Owners of the space | users holding the role `billing:_owner` |
| Its roles | roles `billing:admin`, `billing:viewer`, ... (group `space:billing`) |
| Its apps | apps named `billing: web`, `billing: api`, ... |

Nothing is stored outside Rightful ID and the database is never touched; all
changes go through the public v2 APIs.

What apps must do because the project is shared (the connect guide says this):

- The roles claim holds the user's roles from every space. Apps keep only keys
  starting with their own prefix (`billing:`) and strip it.
- All apps share the project's audience. An API must also check the token's
  `azp` / `client_id` is one of its own space's apps, or a token made for
  another team's app would be accepted.
- Project-wide settings (for example "only users with a role may sign in")
  can't be set per space.

## 2. Operator mode (Ayu's agent)

- `OPERATOR_USER_IDS` holds Ayu's user ID. When that account calls a tool it
  must pass `on_behalf_of` = the developer's login name or email. The server
  looks the developer up in Rightful ID; ownership checks, the space limit and
  the write rate limit use that developer. The developer, not Ayu, becomes the
  space owner. Each audit line shows both (`user_id` = Ayu, `actingFor` = the
  developer).
- Non-operators act only as themselves (`on_behalf_of` refused unless it is
  them). So a developer can later add the server to their own agent and see
  only their own spaces.
- Weak point: the server can't check who is really talking to Ayu's agent. The
  agent must pass the developer's verified email (for example from Slack's own
  user profile), never a name the person typed, and give a secret only to that
  person.

## 3. Sign-in to the MCP server

- Rightful ID is the OAuth server. MCP clients register themselves (dynamic
  client registration, already in this version; instance setting Security >
  dynamic client registration, "enabled" and "allow unauthenticated").
- The server checks each token with introspection, using an API app of a small
  separate project "Rightful ID MCP". It must not be the shared project:
  otherwise any user token of any app in the shared project would be accepted
  (the config refuses that).
- Who may call it: `ALLOWED_ORG_IDS` (Rightful Labs), optional `REQUIRED_ROLE`.

## 4. Access of the service account

- One machine user `rightful-mcp`, JSON key, member of the shared project only
  with PROJECT_OWNER. No organisation or instance role. PROJECT_OWNER gives:
  project/app/role write, user grants on this project, and user.global.read to
  find a developer by login name.
- It can't create projects or touch any other project, organisation setting or
  user. It could, in theory, change or delete anything in the shared project;
  the MCP code exposes no delete tools and checks space ownership on every call.

## 5. Tools

`whoami`, `create_space`, `list_my_spaces`, `get_space`, `add_app` (web, spa,
native, api), `update_redirect_uris`, `rotate_client_secret`, `create_roles`,
`list_roles`, `assign_roles`, `revoke_roles`, `list_role_assignments`,
`add_space_owner`, `get_connect_guide` (Next.js, Express, React SPA, Python, Go,
API, generic). Every tool takes `on_behalf_of` for operators.

Left out on purpose: deleting spaces, apps or projects; project, organisation
and instance settings; users; SAML apps.

## 6. Security rules in the code

- Ownership check before every space action; the same "not found among your
  spaces" answer for "not yours" and "doesn't exist".
- Secrets returned once, never logged or stored by the server.
- Redirect URIs: https only; http://localhost only with development mode;
  custom schemes only for native apps; no wildcards, fragments or `javascript:`.
- Limits: `MAX_SPACES_PER_USER` (default 20) per developer; writes per minute
  per developer (default 30) and 10x that per operator.
- One JSON audit line per change on stdout. `POST /mcp` only, Origin check,
  1 MB body limit. No npm dependencies (Node runs the TypeScript directly).

## 7. Setup steps (nothing done yet; each needs Ayu's yes)

1. Confirm the shared project's exact name and ID in the Rightful Labs
   organisation, and turn on "assert roles on authentication" for it if off.
2. Create service account `rightful-mcp` in Rightful Labs, add it to that
   project only as PROJECT_OWNER, create a JSON key.
3. Create project "Rightful ID MCP" with an API app (basic auth) for token
   introspection.
4. Instance Security settings: enable dynamic client registration and allow
   unauthenticated registration. Side effect: any MCP client can register a
   public client (in a project the engine names "ZITADEL DCR" in the default
   organisation); registration alone gives no access.
5. Railway: new service `mcp`, root directory `apps/mcp`, variables from
   `.env.example`, Railway's default domain; `MCP_PUBLIC_URL` = that domain.
6. Ayu adds `https://<domain>/mcp` to their agent, signs in, and lists the tools.

## 8. Not verified

- Never called the live Rightful ID; tests (15) use an in-memory fake.
- That a project-level PROJECT_OWNER service account is allowed every v2 call
  used (CreateApplication, AddProjectRole, Create/Update/Delete/List
  Authorization, global user lookup). The source suggests yes; the first live
  run will show it.
