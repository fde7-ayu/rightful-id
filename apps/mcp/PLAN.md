# Rightful ID MCP server: plan (v3, 21 Dec 2026)

Lets developers (about 200) set up sign-in and roles for their apps through an
AI agent: create a project for the app, add its sign-in clients and redirect
URIs, create and assign roles, and get credentials plus working connect code.
Today only Ayu's own agent holds the connector (operator mode).

History: v1 made a new project per app in a separate organisation; v2 put
everything in one shared project. On 21 Dec Ayu chose: one new project per
app, inside the existing Rightful Labs organisation, with the service account
as Org Owner of Rightful Labs. This is v3.

## 1. Where things live

- Every developer app gets its own new project in Rightful Labs
  (`APPS_ORG_ID`). The developer (not the operator, not the service account)
  is made PROJECT_OWNER of it.
- A tool works on a project only if the acting developer is PROJECT_OWNER of
  it, it is in Rightful Labs, and it is not protected. Protected: the MCP's own
  project and any ID in `PROTECTED_PROJECT_IDS`. "Not yours" and "doesn't
  exist" get the same answer.
- Because each app has its own project, token audience and the roles claim
  belong to that app alone (no prefixes, no shared audience).

## 2. Operator mode (Ayu's agent)

- `OPERATOR_USER_IDS` holds Ayu's user ID. When that account calls a tool it
  must pass `on_behalf_of` = the developer's login name or email. Ownership,
  the project limit and the write rate limit then use that developer. Each
  audit line shows both (`user_id` = Ayu, `actingFor` = the developer).
- Non-operators act only as themselves. A developer can later add the server to
  their own agent and see only their own projects.
- Weak point: the server can't check who is really talking to Ayu's agent. The
  agent must pass the developer's verified email (for example from Slack's own
  profile), never a name the person typed, and give a secret only to that
  person.

## 3. Sign-in to the MCP server

- Rightful ID is the OAuth server. MCP clients register themselves with dynamic
  client registration (already in this engine version; instance security
  setting "dynamic client registration", enabled + allow unauthenticated). The
  console has no switch for it, so it is set with the settings API.
- The server checks each token with introspection, using API app `mcp-server`
  of the separate project "Rightful ID MCP" (`MCP_PROJECT_ID`).
- Who may call it: `ALLOWED_ORG_IDS` (Rightful Labs), optional `REQUIRED_ROLE`.

## 4. Access of the service account

- Machine user `rightful-mcp` in Rightful Labs, Org Owner of Rightful Labs
  (Ayu's choice). That is wide: it could change any project, user or setting
  in Rightful Labs. The MCP code limits what is reachable: no delete tools, no
  settings or user tools, ownership checked on every call, protected projects
  refused.

## 5. Tools

`whoami`, `create_project`, `list_my_projects`, `get_project`, `add_app` (web,
spa, native, api), `update_redirect_uris`, `rotate_client_secret`,
`create_roles`, `list_roles`, `assign_roles`, `revoke_roles`,
`list_role_assignments`, `add_project_owner`, `get_connect_guide` (Next.js,
Express, React SPA, Python, Go, API, generic). Every tool takes
`on_behalf_of` for operators.

Left out on purpose: deleting projects or apps; project, organisation and
instance settings; users; SAML apps.

## 6. Security rules in the code

- Secrets returned once, never logged or stored by the server.
- Redirect URIs: https only; http://localhost only with development mode;
  custom schemes only for native apps; no wildcards, fragments or `javascript:`.
- Limits: `MAX_PROJECTS_PER_USER` (default 20) per developer; writes per
  minute per developer (default 30) and 10x that per operator.
- One JSON audit line per change on stdout. `POST /mcp` only, Origin check,
  1 MB body limit. No npm dependencies (Node runs the TypeScript directly).

## 7. Setup state (21 Dec)

Done:
1. Service user `rightful-mcp` created and made Org Owner of Rightful Labs.
2. Project "Rightful ID MCP" with API app `mcp-server` (basic auth).
3. Railway service `rightful-id-mcp` built from fde7-ayu/rightful-id main,
   root `apps/mcp`, Railway's default domain; non-secret variables set.

Still to do:
4. Ayu sets the two secrets on Railway: `MCP_INTROSPECT_CLIENT_SECRET` (a new
   secret for `mcp-server`) and `RIGHTFUL_SERVICE_KEY` (a JSON key for
   `rightful-mcp`).
5. `OPERATOR_USER_IDS` = Ayu's user ID; optionally `PROTECTED_PROJECT_IDS`.
6. Turn on dynamic client registration (settings API call by an instance
   admin).
7. Ayu re-pushes Rightful-labs/Rightful-ID main to fde7-ayu/rightful-id main;
   Railway rebuilds. Then add `https://<domain>/mcp` to the agent, sign in and
   list the tools.

## 8. Not verified

- Tests (14) use an in-memory fake Rightful ID; the live API has not been
  called by this server yet.
