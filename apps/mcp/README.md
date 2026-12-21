# Rightful ID MCP server

Lets developers set up sign-in and roles for their apps through an AI agent
(Claude Code, Cursor, VS Code, any MCP client that supports remote HTTP servers
with OAuth). No admin has to add each app by hand. Everything is created inside
one shared Rightful ID project; each app gets its own "space" there.

Design, security rules and setup steps: [PLAN.md](PLAN.md).

## For developers

Add the server to your agent, then sign in with your Rightful ID account when
the browser opens.

```sh
# Claude Code
claude mcp add --transport http rightful-id https://<mcp-service>.up.railway.app/mcp
```

Cursor / VS Code / others: add a remote MCP server with the URL
`https://<mcp-service>.up.railway.app/mcp` (Railway's default domain).

Then ask your agent things like:

- "Create a Rightful ID space billing (Billing Portal) with roles admin and viewer,
  add a web app with redirect https://billing.zappian.com/api/auth/callback/rightful,
  and show me how to connect my Next.js app."
- "Give bob@zappian.com the viewer role in billing."
- "Add http://localhost:3000/api/auth/callback/rightful to a separate dev app."

Tools: `whoami`, `create_space`, `list_my_spaces`, `get_space`, `add_app`,
`update_redirect_uris`, `rotate_client_secret`, `create_roles`, `list_roles`,
`assign_roles`, `revoke_roles`, `list_role_assignments`, `add_space_owner`,
`get_connect_guide`.

You can only see and change spaces you own (or co-own). An operator agent
(listed in `OPERATOR_USER_IDS`) acts for a developer by passing
`on_behalf_of` with that developer's verified email. A client secret is
shown once: put it in your secret manager straight away.

## Running it

No npm dependencies. Node 22.18 or newer runs the TypeScript files directly.

```sh
cp .env.example .env   # fill in the values, see PLAN.md section 6
node --env-file=.env src/server.ts
node --test test/server.test.ts test/units.test.ts   # tests use a fake Rightful ID
```

Railway: service root directory `apps/mcp`, config file `/apps/mcp/railway.json`,
variables from `.env.example`, health check `/ready`.

Endpoints:

- `POST /mcp`: the MCP endpoint (Streamable HTTP, stateless; protocol 2026-07-28
  and the older 2025-xx versions)
- `GET /.well-known/oauth-protected-resource[/mcp]`: OAuth protected resource metadata
- `GET /ready`: health check

Every tool call that changes something writes one JSON audit line to stdout
(`"type":"audit"`) with who did what; secrets and tokens are never logged.
