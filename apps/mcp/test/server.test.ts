// End-to-end tests against the fake Rightful ID. Run: node --test test/
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createServer, type Server } from "node:http";
import { APPS_ORG, MAIN_ORG, MCP_PROJECT, makeKey, startFake } from "./fake-rightful.ts";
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
    APPS_ORG_ID: APPS_ORG,
    RIGHTFUL_SERVICE_KEY: Buffer.from(JSON.stringify(key.json)).toString("base64"),
    ALLOWED_ORG_IDS: MAIN_ORG,
    OPERATOR_USER_IDS: "100000009",
    PROTECTED_PROJECT_IDS: "600000002",
    ALLOWED_ORIGINS: "https://claude.ai",
    MAX_PROJECTS_PER_USER: "3",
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
  assert.equal(who.isError, false);
  assert.equal(who.structuredContent.login_name, "alice@zappian.com");

  // create project with roles
  const cp = await call("tok-alice", "create_project", { name: "Billing Portal", roles: [{ key: "admin" }, { key: "viewer", display_name: "Viewer" }] });
  assert.equal(cp.isError, false, cp.content[0].text);
  const pid = cp.structuredContent.project_id;
  assert.deepEqual(cp.structuredContent.roles_created, ["admin", "viewer"]);
  assert.equal(fake.state.projects.get(pid)!.organizationId, APPS_ORG);
  assert.ok(fake.state.admins.some((a) => a.projectId === pid && a.userId === "100000001" && a.roles.includes("PROJECT_OWNER")));

  // same name again: friendly conflict
  const dup = await call("tok-alice", "create_project", { name: "Billing Portal" });
  assert.equal(dup.isError, true);
  assert.match(dup.content[0].text, /already exists/);

  // web app with secret
  const web = await call("tok-alice", "add_app", { project_id: pid, name: "Billing web", type: "web", redirect_uris: ["https://billing.zappian.com/api/auth/callback/rightful"] });
  assert.equal(web.isError, false, web.content[0].text);
  assert.ok(web.structuredContent.client_secret);
  const webId = web.structuredContent.app_id;

  // spa with localhost needs development mode
  const spaBad = await call("tok-alice", "add_app", { project_id: pid, name: "Billing spa", type: "spa", redirect_uris: ["http://localhost:5173/callback"] });
  assert.equal(spaBad.isError, true);
  assert.match(spaBad.content[0].text, /development_mode/);
  const spa = await call("tok-alice", "add_app", { project_id: pid, name: "Billing spa", type: "spa", redirect_uris: ["http://localhost:5173/callback"], development_mode: true });
  assert.equal(spa.isError, false, spa.content[0].text);
  assert.equal(spa.structuredContent.client_secret, undefined);

  // bad URIs
  for (const uri of ["javascript:alert(1)", "https://x.com/*", "http://evil.com/cb", "https://x.com/cb#frag"]) {
    const r = await call("tok-alice", "add_app", { project_id: pid, name: "Bad", type: "web", redirect_uris: [uri] });
    assert.equal(r.isError, true, uri);
  }
  const native = await call("tok-alice", "add_app", { project_id: pid, name: "Billing mobile", type: "native", redirect_uris: ["com.zappian.billing:/callback", "http://127.0.0.1/callback"] });
  assert.equal(native.isError, false, native.content[0].text);

  // update redirect URIs
  const up = await call("tok-alice", "update_redirect_uris", { project_id: pid, app_id: webId, add: ["https://staging.billing.zappian.com/api/auth/callback/rightful"] });
  assert.equal(up.isError, false, up.content[0].text);
  assert.equal(fake.state.apps.get(webId).oidcConfiguration.redirectUris.length, 2);

  // rotate secret: web yes, spa no
  const rot = await call("tok-alice", "rotate_client_secret", { project_id: pid, app_id: webId });
  assert.equal(rot.isError, false, rot.content[0].text);
  const rotSpa = await call("tok-alice", "rotate_client_secret", { project_id: pid, app_id: spa.structuredContent.app_id });
  assert.equal(rotSpa.isError, true);

  // roles
  const unknownRole = await call("tok-alice", "assign_roles", { project_id: pid, user: "bob@zappian.com", roles: ["owner"] });
  assert.equal(unknownRole.isError, true);
  const as1 = await call("tok-alice", "assign_roles", { project_id: pid, user: "bob@zappian.com", roles: ["viewer"] });
  assert.equal(as1.isError, false, as1.content[0].text);
  const as2 = await call("tok-alice", "assign_roles", { project_id: pid, user: "100000002", roles: ["admin"] });
  assert.deepEqual(as2.structuredContent.roles.sort(), ["admin", "viewer"]);
  const ls = await call("tok-alice", "list_role_assignments", { project_id: pid });
  assert.equal(ls.structuredContent.assignments.length, 1);
  const rv = await call("tok-alice", "revoke_roles", { project_id: pid, user: "bob@zappian.com", roles: ["admin", "viewer"] });
  assert.equal(rv.isError, false);
  assert.equal(fake.state.authz.length, 0);
  const nouser = await call("tok-alice", "assign_roles", { project_id: pid, user: "nobody@zappian.com", roles: ["viewer"] });
  assert.equal(nouser.isError, true);

  // bob can't see alice's project until he is co-owner
  const bobBefore = await call("tok-bob", "get_project", { project_id: pid });
  assert.equal(bobBefore.isError, true);
  assert.match(bobBefore.content[0].text, /not found among the projects you own/);
  const bobApp = await call("tok-bob", "add_app", { project_id: pid, name: "sneaky", type: "api" });
  assert.equal(bobApp.isError, true);
  const co = await call("tok-alice", "add_project_owner", { project_id: pid, user: "bob@zappian.com" });
  assert.equal(co.isError, false, co.content[0].text);
  const eveOwner = await call("tok-alice", "add_project_owner", { project_id: pid, user: "eve@other.com" });
  assert.equal(eveOwner.isError, true);
  const bobAfter = await call("tok-bob", "get_project", { project_id: pid });
  assert.equal(bobAfter.isError, false, bobAfter.content[0].text);
  assert.equal(bobAfter.structuredContent.apps.length, 3);

  // app from another project can't be used through this project
  const other = await call("tok-bob", "create_project", { name: "Bob tools" });
  assert.equal(other.isError, false, other.content[0].text);
  const otherApp = await call("tok-bob", "add_app", { project_id: other.structuredContent.project_id, name: "Bob api", type: "api" });
  assert.equal(otherApp.isError, false, otherApp.content[0].text);
  const cross = await call("tok-alice", "rotate_client_secret", { project_id: pid, app_id: otherApp.structuredContent.app_id });
  assert.equal(cross.isError, true);

  // project in another organisation is refused even for its owner
  const mainOrg = await call("tok-alice", "get_project", { project_id: "600000001" });
  assert.equal(mainOrg.isError, true);
  // a protected project is refused even for its owner
  const prot = await call("tok-alice", "get_project", { project_id: "600000002" });
  assert.equal(prot.isError, true);
  const protApp = await call("tok-alice", "add_app", { project_id: "600000002", name: "x app", type: "api" });
  assert.equal(protApp.isError, true);

  // a non-operator can't act for someone else
  const fakeObo = await call("tok-bob", "get_project", { project_id: pid, on_behalf_of: "alice@zappian.com" });
  assert.equal(fakeObo.isError, true);
  assert.match(fakeObo.content[0].text, /only for operator/);
  assert.equal((await call("tok-bob", "get_project", { project_id: pid, on_behalf_of: "bob@zappian.com" })).isError, false);

  // guide
  const g = await call("tok-alice", "get_connect_guide", { project_id: pid, app_id: webId, framework: "nextjs" });
  assert.equal(g.isError, false);
  assert.match(g.content[0].text, new RegExp(web.structuredContent.client_id.replace(/[.*+?^${}()|[\]\\@]/g, "\\$&")));
  assert.match(g.content[0].text, /NextAuth/);
  for (const fw of ["express", "react-spa", "python", "go", "api", "generic"]) {
    const x = await call("tok-alice", "get_connect_guide", { project_id: pid, app_id: webId, framework: fw });
    assert.equal(x.isError, false, fw);
  }

  // list
  const mine = await call("tok-alice", "list_my_projects", {});
  assert.deepEqual(mine.structuredContent.projects.map((p: any) => p.name), ["Billing Portal"]);

  // project limit (3)
  await call("tok-alice", "create_project", { name: "P2" });
  await call("tok-alice", "create_project", { name: "P3" });
  const p4 = await call("tok-alice", "create_project", { name: "P4" });
  assert.equal(p4.isError, true);
  assert.match(p4.content[0].text, /limit/);

  // argument validation
  const bad = await call("tok-alice", "get_project", { project_id: "../../x" });
  assert.equal(bad.isError, true);
  const extra = await call("tok-alice", "whoami", { sneaky: 1 });
  assert.equal(extra.isError, true);

  // audit log: one line per write, never a secret or token
  const all = auditLines.join("\n");
  assert.ok(auditLines.length > 5);
  assert.doesNotMatch(all, /secret-|rotated-|tok-alice|svc-token/);
  assert.ok(auditLines.some((l) => JSON.parse(l).tool === "create_project" && JSON.parse(l).user_id === "100000001"));
});

test("operator mode: Ayu's agent acts for each developer", async () => {
  const noObo = await call("tok-ayu", "create_project", { name: "Ops tool" });
  assert.equal(noObo.isError, true);
  assert.match(noObo.content[0].text, /on_behalf_of/);
  assert.equal((await call("tok-ayu", "whoami", {})).isError, false);

  const cp = await call("tok-ayu", "create_project", { name: "Ops tool", roles: [{ key: "admin" }], on_behalf_of: "bob@zappian.com" });
  assert.equal(cp.isError, false, cp.content[0].text);
  const pid = cp.structuredContent.project_id;
  assert.match(cp.content[0].text, /bob@zappian.com is its owner/);
  assert.ok(fake.state.admins.some((a) => a.projectId === pid && a.userId === "100000002" && a.roles.includes("PROJECT_OWNER")));
  assert.ok(!fake.state.admins.some((a) => a.projectId === pid && a.userId === "100000009"), "the operator does not become owner");

  const app = await call("tok-ayu", "add_app", { project_id: pid, name: "Ops web", type: "web", redirect_uris: ["https://ops.zappian.com/cb"], on_behalf_of: "bob@zappian.com" });
  assert.equal(app.isError, false, app.content[0].text);
  assert.ok(app.structuredContent.client_secret);

  // acting for alice, the operator can't touch bob's project
  const cross = await call("tok-ayu", "get_project", { project_id: pid, on_behalf_of: "alice@zappian.com" });
  assert.equal(cross.isError, true);
  assert.match(cross.content[0].text, /alice@zappian.com owns/);
  // developers outside the allowed organisations are refused
  assert.equal((await call("tok-ayu", "list_my_projects", { on_behalf_of: "eve@other.com" })).isError, true);

  const line = auditLines.map((l) => JSON.parse(l)).find((l) => l.tool === "create_project" && l.user_id === "100000009" && l.outcome === "ok");
  assert.ok(line?.actingFor?.includes("100000002"), "audit shows who the operator acted for");
});

test("service account token and introspection are cached", async () => {
  const s = fake.stats();
  assert.equal(s.serviceTokenIssued, 1);
  assert.ok(s.introspections <= 8, `introspections: ${s.introspections}`);
});
