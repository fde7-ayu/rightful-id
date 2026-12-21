// A small in-memory stand-in for the Rightful ID APIs the MCP server uses.
// Only for local tests: it does what the server expects, not everything the
// real engine does.

import { createServer, type Server } from "node:http";
import { createVerify, generateKeyPairSync } from "node:crypto";

export const MCP_PROJECT = "900000001";
export const APPS_ORG = "800000001";
export const MAIN_ORG = "700000001";
export const OTHER_ORG = "700000002";

type User = { id: string; loginName: string; orgId: string; displayName: string };

export function makeKey() {
  const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  return {
    json: { type: "serviceaccount", keyId: "k1", key: privateKey.export({ type: "pkcs8", format: "pem" }).toString(), userId: "500000001" },
    publicKey,
  };
}

export async function startFake(publicKey: import("node:crypto").KeyObject) {
  let nextId = 300000000;
  const id = () => String(++nextId);
  const users: User[] = [
    { id: "100000001", loginName: "alice@zappian.com", orgId: MAIN_ORG, displayName: "Alice" },
    { id: "100000002", loginName: "bob@zappian.com", orgId: MAIN_ORG, displayName: "Bob" },
    { id: "100000003", loginName: "eve@other.com", orgId: OTHER_ORG, displayName: "Eve" },
    { id: "100000009", loginName: "ayu@zappian.com", orgId: MAIN_ORG, displayName: "Ayu" },
  ];
  const tokens: Record<string, { sub: string; aud: string[]; roles?: string[] }> = {
    "tok-alice": { sub: "100000001", aud: [MCP_PROJECT], roles: ["developer"] },
    "tok-bob": { sub: "100000002", aud: [MCP_PROJECT] },
    "tok-eve": { sub: "100000003", aud: [MCP_PROJECT], roles: ["developer"] },
    "tok-ayu": { sub: "100000009", aud: [MCP_PROJECT] },
    "tok-other-aud": { sub: "100000001", aud: ["123456789"] },
  };
  const projects = new Map<string, { projectId: string; organizationId: string; name: string; projectRoleAssertion: boolean; authorizationRequired: boolean }>();
  // a project in another organisation that alice "owns" (must still be refused)
  projects.set("600000001", { projectId: "600000001", organizationId: MAIN_ORG, name: "Main org project", projectRoleAssertion: false, authorizationRequired: false });
  // a protected project in the apps organisation that alice owns (must be refused)
  projects.set("600000002", { projectId: "600000002", organizationId: APPS_ORG, name: "Protected", projectRoleAssertion: false, authorizationRequired: false });
  const admins: { userId: string; projectId: string; roles: string[] }[] = [
    { userId: "100000001", projectId: "600000001", roles: ["PROJECT_OWNER"] },
    { userId: "100000001", projectId: "600000002", roles: ["PROJECT_OWNER"] },
  ];
  const apps = new Map<string, any>();
  const roles: { projectId: string; key: string; displayName: string; group: string }[] = [];
  const authz: { id: string; userId: string; projectId: string; orgId: string; roles: string[] }[] = [];
  const calls: { method: string; body: any }[] = [];
  let serviceTokenIssued = 0;
  let introspections = 0;

  const err = (code: string, message: string, status: number) => ({ status, body: { code, message } });
  const userById = (uid: string) => users.find((u) => u.id === uid);

  function connect(method: string, b: any): { status: number; body: any } {
    calls.push({ method, body: b });
    switch (method) {
      case "CreateProject": {
        if ([...projects.values()].some((p) => p.organizationId === b.organizationId && p.name === b.name)) return err("already_exists", "Errors.Project.AlreadyExists", 409);
        const pid = id();
        projects.set(pid, { projectId: pid, organizationId: b.organizationId, name: b.name, projectRoleAssertion: b.projectRoleAssertion, authorizationRequired: b.authorizationRequired });
        return { status: 200, body: { projectId: pid, creationDate: new Date().toISOString() } };
      }
      case "GetProject": {
        const p = projects.get(b.projectId);
        return p ? { status: 200, body: { project: p } } : err("not_found", "Errors.Project.NotFound", 404);
      }
      case "DeleteProject":
        projects.delete(b.projectId);
        return { status: 200, body: {} };
      case "AddProjectRole": {
        if (!projects.has(b.projectId)) return err("not_found", "project", 404);
        if (roles.some((r) => r.projectId === b.projectId && r.key === b.roleKey)) return err("already_exists", "Errors.Project.Role.AlreadyExists", 409);
        roles.push({ projectId: b.projectId, key: b.roleKey, displayName: b.displayName, group: b.group ?? "" });
        return { status: 200, body: {} };
      }
      case "ListProjectRoles":
        return { status: 200, body: { projectRoles: roles.filter((r) => r.projectId === b.projectId) } };
      case "CreateAdministrator": {
        if (!userById(b.userId)) return err("not_found", "user", 404);
        if (admins.some((a) => a.userId === b.userId && a.projectId === b.resource.projectId)) return err("already_exists", "member", 409);
        admins.push({ userId: b.userId, projectId: b.resource.projectId, roles: b.roles });
        return { status: 200, body: {} };
      }
      case "ListAdministrators": {
        let list = admins.slice();
        for (const f of b.filters ?? []) {
          if (f.inUserIdsFilter) list = list.filter((a) => f.inUserIdsFilter.ids.includes(a.userId));
          if (f.resource?.projectId) list = list.filter((a) => a.projectId === f.resource.projectId);
          if (f.role) list = list.filter((a) => a.roles.includes(f.role.roleKey));
        }
        return {
          status: 200,
          body: {
            administrators: list.map((a) => {
              const p = projects.get(a.projectId);
              return { user: { id: a.userId }, project: { id: a.projectId, name: p?.name, organizationId: p?.organizationId }, roles: a.roles };
            }),
          },
        };
      }
      case "CreateApplication": {
        const appId = id();
        const clientId = `${appId}@app`;
        const app: any = { applicationId: appId, name: b.name, projectId: b.projectId, state: "APPLICATION_STATE_ACTIVE" };
        let secret = "";
        if (b.oidcConfiguration) {
          app.oidcConfiguration = { ...b.oidcConfiguration, clientId };
          if (b.oidcConfiguration.authMethodType !== "OIDC_AUTH_METHOD_TYPE_NONE") secret = `secret-${appId}`;
        } else {
          app.apiConfiguration = { ...b.apiConfiguration, clientId };
          secret = `secret-${appId}`;
        }
        apps.set(appId, app);
        const conf = { clientId, ...(secret ? { clientSecret: secret } : {}) };
        return { status: 200, body: { applicationId: appId, ...(b.oidcConfiguration ? { oidcConfiguration: conf } : { apiConfiguration: conf }) } };
      }
      case "ListApplications": {
        const pid = b.filters?.find((f: any) => f.projectIdFilter)?.projectIdFilter.projectId;
        return { status: 200, body: { applications: [...apps.values()].filter((a) => !pid || a.projectId === pid) } };
      }
      case "UpdateApplication": {
        const a = apps.get(b.applicationId);
        if (!a || a.projectId !== b.projectId) return err("not_found", "app", 404);
        a.oidcConfiguration = { ...a.oidcConfiguration, ...b.oidcConfiguration };
        return { status: 200, body: {} };
      }
      case "GenerateClientSecret":
        return { status: 200, body: { clientSecret: `rotated-${b.applicationId}-${Date.now()}` } };
      case "CreateAuthorization": {
        if (!userById(b.userId)) return err("not_found", "user", 404);
        if (authz.some((x) => x.userId === b.userId && x.projectId === b.projectId)) return err("already_exists", "Errors.UserGrant.AlreadyExists", 409);
        const known = roles.filter((r) => r.projectId === b.projectId).map((r) => r.key);
        if (b.roleKeys.some((k: string) => !known.includes(k))) return err("failed_precondition", "Errors.Project.Role.NotFound", 400);
        const aid = id();
        authz.push({ id: aid, userId: b.userId, projectId: b.projectId, orgId: b.organizationId, roles: b.roleKeys });
        return { status: 200, body: { id: aid } };
      }
      case "UpdateAuthorization": {
        const a = authz.find((x) => x.id === b.id);
        if (!a) return err("not_found", "authz", 404);
        const known = roles.filter((r) => r.projectId === a.projectId).map((r) => r.key);
        if (b.roleKeys.some((k: string) => !known.includes(k))) return err("failed_precondition", "Errors.Project.Role.NotFound", 400);
        a.roles = b.roleKeys;
        return { status: 200, body: {} };
      }
      case "DeleteAuthorization": {
        const i = authz.findIndex((x) => x.id === b.id);
        if (i >= 0) authz.splice(i, 1);
        return { status: 200, body: {} };
      }
      case "ListAuthorizations": {
        let list = authz.slice();
        for (const f of b.filters ?? []) {
          if (f.projectId) list = list.filter((a) => a.projectId === f.projectId.id);
          if (f.inUserIds) list = list.filter((a) => f.inUserIds.ids.includes(a.userId));
        }
        return {
          status: 200,
          body: {
            authorizations: list.map((a) => ({
              id: a.id,
              project: { id: a.projectId },
              organization: { id: a.orgId },
              user: { id: a.userId, preferredLoginName: userById(a.userId)?.loginName, displayName: userById(a.userId)?.displayName },
              roles: a.roles.map((k) => ({ key: k })),
              state: "STATE_ACTIVE",
            })),
          },
        };
      }
      default:
        return err("unimplemented", method, 404);
    }
  }

  const server: Server = createServer(async (req, res) => {
    const chunks: Buffer[] = [];
    for await (const c of req) chunks.push(c as Buffer);
    const raw = Buffer.concat(chunks).toString();
    const url = new URL(req.url ?? "/", "http://x");
    const reply = (status: number, body: any) => {
      res.writeHead(status, { "Content-Type": "application/json" });
      res.end(JSON.stringify(body));
    };

    if (url.pathname === "/oauth/v2/token") {
      const f = new URLSearchParams(raw);
      const [h, c, s] = (f.get("assertion") ?? "").split(".");
      const v = createVerify("RSA-SHA256");
      v.update(`${h}.${c}`);
      const ok = v.verify(publicKey, Buffer.from(s ?? "", "base64url"));
      const claims = ok ? JSON.parse(Buffer.from(c, "base64url").toString()) : {};
      if (!ok || claims.sub !== "500000001" || f.get("grant_type") !== "urn:ietf:params:oauth:grant-type:jwt-bearer") {
        return reply(400, { error: "invalid_grant" });
      }
      serviceTokenIssued++;
      return reply(200, { access_token: "svc-token", token_type: "Bearer", expires_in: 3600 });
    }
    if (url.pathname === "/oauth/v2/introspect") {
      introspections++;
      const basic = Buffer.from((req.headers.authorization ?? "").replace(/^Basic /, ""), "base64").toString();
      if (basic !== "mcp-api:mcp-secret") return reply(401, { error: "invalid_client" });
      const t = tokens[new URLSearchParams(raw).get("token") ?? ""];
      // like the real engine: only active when the audience includes the caller's project
      if (!t || !t.aud.includes(MCP_PROJECT)) return reply(200, { active: false });
      const u = userById(t.sub)!;
      const body: any = {
        active: true,
        iss: `http://127.0.0.1:${(server.address() as any).port}`,
        sub: u.id,
        aud: t.aud,
        client_id: "dcr-client-1",
        exp: Math.floor(Date.now() / 1000) + 3600,
        username: u.loginName,
        email: u.loginName,
        name: u.displayName,
        "urn:zitadel:iam:user:resourceowner:id": u.orgId,
      };
      if (t.roles) body[`urn:zitadel:iam:org:project:${MCP_PROJECT}:roles`] = Object.fromEntries(t.roles.map((r) => [r, { [u.orgId]: "x" }]));
      return reply(200, body);
    }
    if (req.headers.authorization !== "Bearer svc-token") return reply(401, { code: "unauthenticated", message: "no token" });
    if (url.pathname === "/management/v1/global/users/_by_login_name") {
      const u = users.find((x) => x.loginName === url.searchParams.get("loginName"));
      if (!u) return reply(404, { code: 5, message: "Errors.User.NotFound" });
      return reply(200, { user: { id: u.id, preferredLoginName: u.loginName, human: { profile: { displayName: u.displayName } }, details: { resourceOwner: u.orgId } } });
    }
    const m = /^\/zitadel\.[a-z_]+\.v2\.[A-Za-z]+\/([A-Za-z]+)$/.exec(url.pathname);
    if (m && req.method === "POST") {
      const r = connect(m[1], JSON.parse(raw || "{}"));
      return reply(r.status, r.body);
    }
    reply(404, { code: "not_found", message: url.pathname });
  });

  await new Promise<void>((r) => server.listen(0, "127.0.0.1", () => r()));
  const port = (server.address() as any).port as number;
  return {
    url: `http://127.0.0.1:${port}`,
    close: () => new Promise<void>((r) => server.close(() => r())),
    state: { projects, apps, roles, admins, authz, calls, users },
    stats: () => ({ serviceTokenIssued, introspections }),
  };
}
