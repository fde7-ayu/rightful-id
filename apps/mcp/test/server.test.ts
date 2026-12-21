// End-to-end tests against the fake Rightful ID. Run: node --test test/
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createServer, type Server } from "node:http";
import { APP_PROJECT, MAIN_ORG, MCP_PROJECT, makeKey, startFake } from "./fake-rightful.ts";
import { loadConfig } from "../src/config.ts";
import { createApp } from "../src/server.ts";

let fake: Awaited<ReturnType<typeof startFake>>;
let server: Server;
let base = "";
const auditLines: string[] = [];

before(async () => {
  const key = makeKey();
  fake = await startFake(key.publicKey);
  const cfg = loadConfig({
    MCP_PUBLIC_URL: "http://localhost:9999",
    RIGHTFUL_ISSUER: fake.url,
    MCP_PROJECT_ID: MCP_PROJECT,
    MCP_INTROSPECT_CLIENT_ID: "mcp-api",
    MCP_INTROSPECT_CLIENT_SECRET: "mcp-secret",
    APP_PROJECT_ID: APP_PROJECT,
    OPERATOR_USER_IDS: "100000009",
    RIGHTFUL_SERVICE_KEY: Buffer.from(JSON.stringify(key.json)).toString("base64"),
    ALLOWED_ORG_IDS: MAIN_ORG,
    ALLOWED_ORIGINS: "https://claude.ai",
    MAX_SPACES_PER_USER: "3",
    WRITES_PER_MINUTE: "100",
  } as any);
  const app = createApp(cfg, { log: (l) => auditLines.push(l) });
  server = createServer(app.handle);
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", () => r()));
  base = `http://127.0.0.1:${(server.address() as any).port}`;
});

after(async () => {
  await new Promise<void>((r) => server.close(() => r()));
  await fake.close();
});

let nextId = 1;
async function rpc(token: string | undefined, method: string, params: any = {}, opts: { modern?: boolean; headers?: Record<string, string> } = {}) {
  const modern = opts.modern ?? true;
  const headers: Record<string, string> = { "Content-Type": "application/json", Accept: "application/json, text/event-stream" };
  if (token) headers.Authorization = `Bearer ${token}`;
  const p = { ...params };
  if (modern) {
    p._meta = { "io.modelcontextprotocol/protocolVersion": "2026-07-28", "io.modelcontextprotocol/clientInfo": { name: "test", version: "1" } };
    headers["MCP-Protocol-Version"] = "2026-07-28";
    headers["Mcp-Method"] = method;
    if (method === "tools/call") headers["Mcp-Name"] = params.name;
  } else {
    headers["MCP-Protocol-Version"] = "2025-06-18";
  }
  Object.assign(headers, opts.headers ?? {});
  const res = await fetch(`${base}/mcp`, { method: "POST", headers, body: JSON.stringify({ jsonrpc: "2.0", id: nextId++, method, params: p }) });
  const text = await res.text();
  return { status: res.status, headers: res.headers, json: text ? JSON.parse(text) : undefined };
}

async function call(token: string, name: string, args: any) {
  const r = await rpc(token, "tools/call", { name, arguments: args });
  assert.equal(r.status, 200, JSON.stringify(r.json));
  return r.json.result as { content: { text: string }[]; structuredContent?: any; isError: boolean };
}

test("protected resource metadata", async () => {
  const res = await fetch(`${base}/.well-known/oauth-protected-resource/mcp`);
  const m = await res.json();
  assert.equal(m.resource, "http://localhost:9999/mcp");
  assert.deepEqual(m.authorization_servers, [fake.url]);
  assert.ok(m.scopes_supported.includes(`urn:zitadel:iam:org:project:id:${MCP_PROJECT}:aud`));
});

test("no token: 401 with resource metadata and scope", async () => {
  const r = await rpc(undefined, "tools/list");
  assert.equal(r.status, 401);
  const h = r.headers.get("www-authenticate") ?? "";
  assert.match(h, /resource_metadata="http:\/\/localhost:9999\/\.well-known\/oauth-protected-resource\/mcp"/);
  assert.match(h, /scope="[^"]*:aud/);
});

test("token for another audience is refused", async () => {
  const r = await rpc("tok-other-aud", "tools/list");
  assert.equal(r.status, 401);
});

test("user from an organisation that isn't allowed gets 403", async () => {
  const r = await rpc("tok-eve", "tools/list");
  assert.equal(r.status, 403);
});

test("foreign browser origin is refused", async () => {
  const r = await rpc("tok-alice", "tools/list", {}, { headers: { Origin: "https://evil.example" } });
  assert.equal(r.status, 403);
  const ok = await rpc("tok-alice", "tools/list", {}, { headers: { Origin: "https://claude.ai" } });
  assert.equal(ok.status, 200);
});

test("GET on /mcp is 405", async () => {
  const res = await fetch(`${base}/mcp`, { headers: { Authorization: "Bearer tok-alice" } });
  assert.equal(res.status, 405);
});

test("legacy clients: initialize, notification, tools/list", async () => {
  const init = await rpc("tok-alice", "initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "old", version: "1" } }, { modern: false, headers: { "MCP-Protocol-Version": "" } });
  assert.equal(init.status, 200);
  assert.equal(init.json.result.protocolVersion, "2025-06-18");
  assert.ok(init.json.result.capabilities.tools);
  assert.equal(init.headers.get("mcp-session-id"), null);

  const res = await fetch(`${base}/mcp`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer tok-alice", "MCP-Protocol-Version": "2025-06-18" },
    body: JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }),
  });
  assert.equal(res.status, 202);

  const list = await rpc("tok-alice", "tools/list", {}, { modern: false });
  assert.equal(list.status, 200);
  assert.equal(list.json.result.resultType, undefined);
  assert.ok(list.json.result.tools.some((t: any) => t.name === "add_app"));
});

test("modern clients: discover, header checks, versions, unknown methods", async () => {
  const d = await rpc("tok-alice", "server/discover");
  assert.equal(d.status, 200);
  assert.equal(d.json.result.resultType, "complete");
  assert.ok(d.json.result.supportedVersions.includes("2026-07-28"));
  assert.ok(typeof d.json.result.ttlMs === "number");

  const mism = await rpc("tok-alice", "tools/list", {}, { headers: { "Mcp-Method": "tools/call" } });
  assert.equal(mism.status, 400);
  assert.equal(mism.json.error.code, -32020);

  const nameMism = await rpc("tok-alice", "tools/call", { name: "whoami", arguments: {} }, { headers: { "Mcp-Name": "list_roles" } });
  assert.equal(nameMism.status, 400);

  const b64 = await rpc("tok-alice", "tools/call", { name: "whoami", arguments: {} }, { headers: { "Mcp-Name": `=?base64?${Buffer.from("whoami").toString("base64")}?=` } });
  assert.equal(b64.status, 200);

  const res = await fetch(`${base}/mcp`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer tok-alice", "MCP-Protocol-Version": "2099-01-01", "Mcp-Method": "tools/list" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 9, method: "tools/list", params: { _meta: { "io.modelcontextprotocol/protocolVersion": "2099-01-01" } } }),
  });
  assert.equal(res.status, 400);
  assert.equal((await res.json()).error.code, -32022);

  const unknown = await rpc("tok-alice", "resources/list");
  assert.equal(unknown.status, 404);
  assert.equal(unknown.json.error.code, -32601);
});

test("whole developer flow", async () => {
  const who = await call("tok-alice", "whoami", {});
  assert.equal(who.isError, false, who.content[0].text);
  assert.equal(who.structuredContent.login_name, "alice@zappian.com");
  assert.equal(who.structuredContent.project, "Asset Stack");

  // create a space with roles
  const cs = await call("tok-alice", "create_space", { space: "billing", name: "Billing Portal", roles: ["admin", "viewer"] });
  assert.equal(cs.isError, false, cs.content[0].text);
  assert.deepEqual(cs.structuredContent.roles_created, ["admin", "viewer"]);
  const keys = fake.state.roles.filter((r) => r.projectId === APP_PROJECT).map((r) => r.key).sort();
  assert.deepEqual(keys, ["billing:_owner", "billing:admin", "billing:viewer"]);
  assert.ok(fake.state.authz.some((a) => a.userId === "100000001" && a.roles.includes("billing:_owner")));
  // nothing created outside the shared project
  assert.equal(fake.state.calls.filter((c) => c.method === "CreateProject").length, 0);

  const dup = await call("tok-bob", "create_space", { space: "billing", name: "Mine now" });
  assert.equal(dup.isError, true);
  assert.match(dup.content[0].text, /already exists/);

  // apps
  const web = await call("tok-alice", "add_app", { space: "billing", name: "web", type: "web", redirect_uris: ["https://billing.zappian.com/api/auth/callback/rightful"] });
  assert.equal(web.isError, false, web.content[0].text);
  assert.ok(web.structuredContent.client_secret);
  const webId = web.structuredContent.app_id;
  assert.equal(fake.state.apps.get(webId).name, "billing: web");
  assert.equal(fake.state.apps.get(webId).projectId, APP_PROJECT);

  const spaBad = await call("tok-alice", "add_app", { space: "billing", name: "spa", type: "spa", redirect_uris: ["http://localhost:5173/callback"] });
  assert.equal(spaBad.isError, true);
  const spa = await call("tok-alice", "add_app", { space: "billing", name: "spa", type: "spa", redirect_uris: ["http://localhost:5173/callback"], development_mode: true });
  assert.equal(spa.isError, false, spa.content[0].text);
  assert.equal(spa.structuredContent.client_secret, undefined);
  for (const uri of ["javascript:alert(1)", "https://x.com/*", "http://evil.com/cb", "https://x.com/cb#frag"]) {
    const r = await call("tok-alice", "add_app", { space: "billing", name: "bad", type: "web", redirect_uris: [uri] });
    assert.equal(r.isError, true, uri);
  }
  const up = await call("tok-alice", "update_redirect_uris", { space: "billing", app_id: webId, add: ["https://staging.billing.zappian.com/api/auth/callback/rightful"] });
  assert.equal(up.isError, false, up.content[0].text);
  assert.equal(fake.state.apps.get(webId).oidcConfiguration.redirectUris.length, 2);
  const rot = await call("tok-alice", "rotate_client_secret", { space: "billing", app_id: webId });
  assert.equal(rot.isError, false, rot.content[0].text);
  assert.equal((await call("tok-alice", "rotate_client_secret", { space: "billing", app_id: spa.structuredContent.app_id })).isError, true);

  // roles: bob gets billing roles, and roles in another space are kept
  const bobSpace = await call("tok-bob", "create_space", { space: "crm", name: "CRM", roles: ["agent"] });
  assert.equal(bobSpace.isError, false, bobSpace.content[0].text);
  const as1 = await call("tok-alice", "assign_roles", { space: "billing", user: "bob@zappian.com", roles: ["viewer", "admin"] });
  assert.equal(as1.isError, false, as1.content[0].text);
  assert.deepEqual(as1.structuredContent.roles.sort(), ["admin", "viewer"]);
  const bobKeys = () => fake.state.authz.find((a) => a.userId === "100000002")!.roles.slice().sort();
  assert.deepEqual(bobKeys(), ["billing:admin", "billing:viewer", "crm:_owner"]);
  const rv = await call("tok-alice", "revoke_roles", { space: "billing", user: "bob@zappian.com", roles: ["admin", "viewer"] });
  assert.equal(rv.isError, false);
  assert.deepEqual(bobKeys(), ["crm:_owner"]);
  // alice can't hand out roles of bob's space, or make herself owner of it
  assert.equal((await call("tok-alice", "assign_roles", { space: "crm", user: "me", roles: ["agent"] })).isError, true);
  assert.equal((await call("tok-alice", "add_space_owner", { space: "crm", user: "me" })).isError, true);
  assert.equal((await call("tok-alice", "assign_roles", { space: "billing", user: "me", roles: ["_owner"] })).isError, true);
  assert.equal((await call("tok-alice", "assign_roles", { space: "billing", user: "nobody@zappian.com", roles: ["viewer"] })).isError, true);

  // isolation between spaces
  const bobBefore = await call("tok-bob", "get_space", { space: "billing" });
  assert.equal(bobBefore.isError, true);
  assert.match(bobBefore.content[0].text, /not found among the spaces you own/);
  assert.equal((await call("tok-bob", "add_app", { space: "billing", name: "sneaky", type: "api" })).isError, true);
  const crmApi = await call("tok-bob", "add_app", { space: "crm", name: "api", type: "api" });
  assert.equal(crmApi.isError, false, crmApi.content[0].text);
  assert.equal((await call("tok-alice", "rotate_client_secret", { space: "billing", app_id: crmApi.structuredContent.app_id })).isError, true);
  const aliceView = await call("tok-alice", "get_space", { space: "billing" });
  assert.equal(aliceView.structuredContent.apps.length, 2);

  // co-owner
  const co = await call("tok-alice", "add_space_owner", { space: "billing", user: "bob@zappian.com" });
  assert.equal(co.isError, false, co.content[0].text);
  assert.equal((await call("tok-alice", "add_space_owner", { space: "billing", user: "eve@other.com" })).isError, true);
  const bobAfter = await call("tok-bob", "get_space", { space: "billing" });
  assert.equal(bobAfter.isError, false, bobAfter.content[0].text);
  const ls = await call("tok-alice", "list_role_assignments", { space: "billing" });
  assert.deepEqual(ls.structuredContent.assignments.map((a: any) => a.login_name).sort(), ["alice@zappian.com", "bob@zappian.com"]);

  // guides
  const g = await call("tok-alice", "get_connect_guide", { space: "billing", app_id: webId, framework: "nextjs" });
  assert.equal(g.isError, false);
  assert.match(g.content[0].text, /NextAuth/);
  assert.match(g.content[0].text, /billing:/);
  for (const fw of ["express", "react-spa", "python", "go", "api", "generic"]) {
    assert.equal((await call("tok-alice", "get_connect_guide", { space: "billing", app_id: webId, framework: fw })).isError, false, fw);
  }

  const mine = await call("tok-bob", "list_my_spaces", {});
  assert.deepEqual(mine.structuredContent.spaces.map((p: any) => p.space), ["billing", "crm"]);

  // space limit (3)
  await call("tok-alice", "create_space", { space: "p-two", name: "P2" });
  await call("tok-alice", "create_space", { space: "p-three", name: "P3" });
  const p4 = await call("tok-alice", "create_space", { space: "p-four", name: "P4" });
  assert.equal(p4.isError, true);
  assert.match(p4.content[0].text, /limit/);

  // argument validation
  assert.equal((await call("tok-alice", "get_space", { space: "../x" })).isError, true);
  assert.equal((await call("tok-alice", "whoami", { sneaky: 1 })).isError, true);
  // a non-operator can't act for someone else
  const fakeObo = await call("tok-bob", "get_space", { space: "crm", on_behalf_of: "alice@zappian.com" });
  assert.equal(fakeObo.isError, true);
  assert.match(fakeObo.content[0].text, /only for operator/);
  assert.equal((await call("tok-bob", "get_space", { space: "crm", on_behalf_of: "bob@zappian.com" })).isError, false);
});

test("operator mode: Ayu's agent acts for each developer", async () => {
  const noObo = await call("tok-ayu", "create_space", { space: "ops-tool", name: "Ops tool" });
  assert.equal(noObo.isError, true);
  assert.match(noObo.content[0].text, /on_behalf_of/);
  assert.equal((await call("tok-ayu", "whoami", {})).isError, false);

  const cs = await call("tok-ayu", "create_space", { space: "ops-tool", name: "Ops tool", roles: ["admin"], on_behalf_of: "bob@zappian.com" });
  assert.equal(cs.isError, false, cs.content[0].text);
  assert.equal(cs.structuredContent.owner, "bob@zappian.com");
  assert.ok(fake.state.authz.find((a) => a.userId === "100000002")!.roles.includes("ops-tool:_owner"));
  assert.ok(!fake.state.authz.some((a) => a.userId === "100000009"), "the operator does not become owner");

  const app = await call("tok-ayu", "add_app", { space: "ops-tool", name: "web", type: "web", redirect_uris: ["https://ops.zappian.com/cb"], on_behalf_of: "bob@zappian.com" });
  assert.equal(app.isError, false, app.content[0].text);
  assert.match(app.content[0].text, /Give it only to bob@zappian.com/);

  // acting for alice, the operator can't touch bob's space
  const cross = await call("tok-ayu", "get_space", { space: "ops-tool", on_behalf_of: "alice@zappian.com" });
  assert.equal(cross.isError, true);
  // developers outside the allowed organisations are refused
  assert.equal((await call("tok-ayu", "list_my_spaces", { on_behalf_of: "eve@other.com" })).isError, true);
  // bob sees the space as his own
  assert.equal((await call("tok-bob", "get_space", { space: "ops-tool" })).isError, false);

  const line = auditLines.map((l) => JSON.parse(l)).find((l) => l.tool === "create_space" && l.space === "ops-tool");
  assert.equal(line.user_id, "100000009");
  assert.match(line.actingFor, /100000002 bob@zappian.com/);
  assert.doesNotMatch(auditLines.join("\n"), /secret-|rotated-|tok-|svc-token/);
});

test("tokens issued to apps in the shared project can't sign in to the MCP server", async () => {
  const r = await rpc("tok-app-user", "tools/list");
  assert.equal(r.status, 401);
});

test("service account token and introspection are cached", async () => {
  const s = fake.stats();
  assert.equal(s.serviceTokenIssued, 1);
  assert.ok(s.introspections <= 8, `introspections: ${s.introspections}`);
});
