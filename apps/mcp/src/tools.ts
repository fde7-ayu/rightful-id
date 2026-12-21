// The MCP tools.
//
// Everything lives inside ONE existing Rightful ID project (APP_PROJECT_ID, in
// the Rightful Labs organisation). The service account only has access to that
// project. A developer's "space" is a slice of it:
//   - space marker role   `<space>:_owner`  (display name = space name, group = `space:<space>`)
//   - the space's roles   `<space>:<role>`  (group = `space:<space>`)
//   - the space's apps    named `<space>: <app name>`
//   - owners of a space   = users who hold the `<space>:_owner` role
// Every tool checks that the acting developer owns the space before acting.
//
// Operator mode: a caller listed in OPERATOR_USER_IDS (Ayu's own agent) must
// name the developer it acts for in `on_behalf_of`; ownership, limits and the
// audit log then use that developer. Other callers act as themselves.

import type { Identity } from "./auth.ts";
import type { Config } from "./config.ts";
import { RightfulError, SVC, type RightfulClient } from "./rightful.ts";
import { ArgError, checkRedirectUris, type AppType, type Schema } from "./validate.ts";
import { FRAMEWORKS, buildGuide, defaultFramework, endpoints, rolesClaim, scopesFor } from "./guide.ts";
import type { AuditEntry } from "./support.ts";

export type Actor = { userId: string; label: string; orgId?: string };
export type ToolCtx = { who: Identity; cfg: Config; api: RightfulClient; actor: Actor; operator: boolean };

export type ToolOutput = {
  text: string;
  data: Record<string, unknown>;
  audit?: Omit<AuditEntry, "tool" | "outcome">;
};

export class ToolError extends Error {
  kind: "denied" | "invalid" | "not_found" | "conflict" | "limit";
  constructor(kind: ToolError["kind"], message: string) {
    super(message);
    this.kind = kind;
  }
}

export type Tool = {
  name: string;
  title: string;
  description: string;
  inputSchema: Schema;
  write: boolean;
  annotations: { readOnlyHint: boolean; destructiveHint: boolean; idempotentHint: boolean; openWorldHint: boolean };
  run: (ctx: ToolCtx, args: any) => Promise<ToolOutput>;
};

const OWNER = "_owner";
const SPACE = { type: "string", pattern: "^[a-z][a-z0-9-]{1,30}$", description: "Space ID (short lowercase name), e.g. billing-portal" } as const;
const APP_ID = { type: "string", pattern: "^[0-9]{6,32}$", description: "App ID from add_app or get_space" } as const;
const ROLE = { type: "string", pattern: "^[a-z0-9][a-z0-9_.-]{0,60}$", description: "Role name inside the space, e.g. admin, billing.viewer" } as const;
const USER_REF = {
  type: "string",
  minLength: 1,
  maxLength: 200,
  description: 'The user: their login name (usually their email), their Rightful ID user ID, or "me".',
} as const;
export const ON_BEHALF_OF = {
  type: "string",
  minLength: 3,
  maxLength: 200,
  description:
    "Operator agents only: the developer you are acting for (their Rightful ID login name or email, as verified by your own platform). Required for operators, refused for everyone else.",
} as const;
const URI_LIST = { type: "array", items: { type: "string", minLength: 1, maxLength: 500 }, maxItems: 20 } as const;
const MAX_APPS_PER_SPACE = 20;

const APP_TYPE_TO_OIDC: Record<string, string> = {
  web: "OIDC_APP_TYPE_WEB",
  spa: "OIDC_APP_TYPE_USER_AGENT",
  native: "OIDC_APP_TYPE_NATIVE",
};

const ownerKey = (space: string) => `${space}:${OWNER}`;
const roleKey = (space: string, role: string) => `${space}:${role}`;
const appPrefix = (space: string) => `${space}: `;

// ---------- helpers ----------

function cleanName(s: string, what: string): string {
  const v = s.trim();
  if (!v) throw new ArgError(`${what} must not be empty`);
  if (/[\u0000-\u001f\u007f<>]/.test(v)) throw new ArgError(`${what} contains characters that are not allowed`);
  return v;
}

function translate(e: unknown): never {
  if (e instanceof ToolError || e instanceof ArgError) throw e;
  if (e instanceof RightfulError) {
    if (e.code === "not_found" || e.status === 404) throw new ToolError("not_found", `Rightful ID: not found (${e.message})`);
    if (e.code === "already_exists" || e.status === 409) throw new ToolError("conflict", `Rightful ID: already exists (${e.message})`);
    if (e.code === "invalid_argument" || e.code === "failed_precondition" || e.status === 400) {
      throw new ToolError("invalid", `Rightful ID refused the request: ${e.message}`);
    }
    if (e.code === "permission_denied" || e.code === "unauthenticated" || e.status === 401 || e.status === 403) {
      throw new Error(`the MCP service account was refused by Rightful ID (${e.code}); an admin needs to check its access to the project`);
    }
  }
  throw e;
}

let projectOrgCache: { projectId: string; orgId: string; name: string } | undefined;

// The organisation that owns the shared project (needed for role assignments).
export async function sharedProject(ctx: { cfg: Config; api: RightfulClient }): Promise<{ orgId: string; name: string }> {
  if (projectOrgCache?.projectId === ctx.cfg.appProjectId) return projectOrgCache;
  const r = await ctx.api.call<{ project?: any }>(SVC.project, "GetProject", { projectId: ctx.cfg.appProjectId }).catch(translate);
  if (!r.project?.organizationId) throw new Error("the shared project was not found; check APP_PROJECT_ID");
  projectOrgCache = { projectId: ctx.cfg.appProjectId, orgId: r.project.organizationId, name: r.project.name ?? "" };
  return projectOrgCache;
}

// Lists every page of a list method.
async function listAll(ctx: ToolCtx, service: string, method: string, body: Record<string, unknown>, key: string): Promise<any[]> {
  const out: any[] = [];
  const limit = 1000;
  for (let offset = 0; offset < 20_000; offset += limit) {
    const r = await ctx.api.call<any>(service, method, { ...body, pagination: { offset: String(offset), limit } }).catch(translate);
    const page: any[] = r[key] ?? [];
    out.push(...page);
    if (page.length < limit) break;
  }
  return out;
}

async function allRoles(ctx: ToolCtx): Promise<{ key: string; displayName: string; group: string }[]> {
  const rows = await listAll(ctx, SVC.project, "ListProjectRoles", { projectId: ctx.cfg.appProjectId }, "projectRoles");
  return rows.map((x) => ({ key: String(x.key), displayName: String(x.displayName ?? ""), group: String(x.group ?? "") }));
}

async function spaceInfo(ctx: ToolCtx, space: string): Promise<{ name: string } | undefined> {
  const r = (await allRoles(ctx)).find((x) => x.key === ownerKey(space));
  return r ? { name: r.displayName || space } : undefined;
}

async function spaceRoles(ctx: ToolCtx, space: string) {
  const prefix = `${space}:`;
  return (await allRoles(ctx))
    .filter((r) => r.key.startsWith(prefix) && r.key !== ownerKey(space))
    .map((r) => ({ role: r.key.slice(prefix.length), key: r.key, display_name: r.displayName }));
}

// The user's one authorization (role assignment) on the shared project, if any.
async function findAuthorization(ctx: ToolCtx, userId: string): Promise<any | undefined> {
  const r = await ctx.api
    .call<{ authorizations?: any[] }>(SVC.authz, "ListAuthorizations", {
      pagination: { limit: 10 },
      filters: [{ projectId: { id: ctx.cfg.appProjectId } }, { inUserIds: { ids: [userId] } }],
    })
    .catch(translate);
  const { orgId } = await sharedProject(ctx);
  return (r.authorizations ?? []).find(
    (a) => a?.user?.id === userId && a?.project?.id === ctx.cfg.appProjectId && (!a.organization?.id || a.organization.id === orgId),
  );
}

const keysOf = (a: any): string[] => (a?.roles ?? []).map((r: any) => String(r.key));

// Adds or removes role keys on a user's authorization, keeping all other roles.
async function changeRoles(ctx: ToolCtx, userId: string, add: string[], remove: string[] = []): Promise<string[]> {
  const existing = await findAuthorization(ctx, userId);
  const cur = keysOf(existing);
  const next = [...new Set([...cur.filter((k) => !remove.includes(k)), ...add])];
  const same = next.length === cur.length && next.every((k) => cur.includes(k));
  if (same) return next;
  if (!existing) {
    const { orgId } = await sharedProject(ctx);
    await ctx.api
      .call(SVC.authz, "CreateAuthorization", { userId, projectId: ctx.cfg.appProjectId, organizationId: orgId, roleKeys: next })
      .catch(translate);
  } else if (next.length === 0) {
    await ctx.api.call(SVC.authz, "DeleteAuthorization", { id: existing.id }).catch(translate);
  } else {
    await ctx.api.call(SVC.authz, "UpdateAuthorization", { id: existing.id, roleKeys: next }).catch(translate);
  }
  return next;
}

async function ownedSpaces(ctx: ToolCtx, userId = ctx.actor.userId): Promise<string[]> {
  const a = await findAuthorization(ctx, userId);
  return keysOf(a)
    .filter((k) => k.endsWith(`:${OWNER}`))
    .map((k) => k.slice(0, -(OWNER.length + 1)))
    .sort();
}

// Returns the space if the acting developer owns it. Same message for "not
// yours" and "doesn't exist", so space names can't be probed.
async function ownedSpace(ctx: ToolCtx, space: string): Promise<{ space: string; name: string }> {
  const denied = new ToolError("denied", `space "${space}" was not found among the spaces ${ctx.operator ? `${ctx.actor.label} owns` : "you own"}`);
  if (!(await ownedSpaces(ctx)).includes(space)) throw denied;
  const info = await spaceInfo(ctx, space);
  if (!info) throw denied;
  return { space, name: info.name };
}

async function spaceApps(ctx: ToolCtx, space: string): Promise<any[]> {
  const apps = await listAll(
    ctx,
    SVC.app,
    "ListApplications",
    { filters: [{ projectIdFilter: { projectId: ctx.cfg.appProjectId } }] },
    "applications",
  );
  return apps.filter((a) => typeof a.name === "string" && a.name.startsWith(appPrefix(space)));
}

async function ownedApp(ctx: ToolCtx, space: string, appId: string): Promise<any> {
  const app = (await spaceApps(ctx, space)).find((a) => a.applicationId === appId);
  if (!app) throw new ToolError("not_found", `app ${appId} is not in space "${space}"`);
  return app;
}

function appSummary(a: any, space: string) {
  const o = a.oidcConfiguration;
  const typeName = o
    ? o.applicationType === "OIDC_APP_TYPE_USER_AGENT"
      ? "spa"
      : o.applicationType === "OIDC_APP_TYPE_NATIVE"
        ? "native"
        : "web"
    : a.apiConfiguration
      ? "api"
      : "unknown";
  return {
    app_id: a.applicationId,
    name: String(a.name ?? "").slice(appPrefix(space).length),
    type: typeName as AppType | "unknown",
    state: a.state,
    client_id: o?.clientId ?? a.apiConfiguration?.clientId ?? "",
    redirect_uris: o?.redirectUris ?? [],
    post_logout_redirect_uris: o?.postLogoutRedirectUris ?? [],
    development_mode: o?.developmentMode ?? false,
    auth_method: o?.authMethodType ?? a.apiConfiguration?.authMethodType ?? "",
  };
}

export async function resolveUser(ctx: { api: RightfulClient; who: Identity; cfg: Config }, ref: string): Promise<Actor> {
  const v = ref.trim();
  if (v.toLowerCase() === "me") return { userId: ctx.who.userId, label: ctx.who.loginName || ctx.who.email, orgId: ctx.who.orgId };
  if (/^[0-9]{6,32}$/.test(v)) return { userId: v, label: v };
  const { orgId } = await sharedProject(ctx);
  const u = await ctx.api.findUserByLoginName(v, orgId).catch(translate);
  if (!u) {
    throw new ToolError("not_found", `no Rightful ID user has the login name "${v}". Ask for their exact login name or user ID (shown in My Account).`);
  }
  return { userId: u.id, label: u.loginName, orgId: u.orgId };
}

const secretNote =
  "This secret is shown once and is not stored by the MCP server. Put it in a secret manager or deployment variables now; never commit it or put it in browser or mobile code. If it is lost or leaked, use rotate_client_secret.";

function obj(properties: Record<string, Schema>, required: string[]): Schema {
  return { type: "object", properties: { ...properties, on_behalf_of: ON_BEHALF_OF }, required, additionalProperties: false };
}

// ---------- tools ----------

export const TOOLS: Tool[] = [
  {
    name: "whoami",
    title: "Who am I",
    description: "Shows the Rightful ID account you are signed in with (and, for operators, the developer you act for), the spaces owned and the limits.",
    inputSchema: obj({}, []),
    write: false,
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    async run(ctx) {
      const owned = await ownedSpaces(ctx);
      const p = await sharedProject(ctx);
      return {
        text: [
          `Signed in as ${ctx.who.name || ctx.who.loginName} (${ctx.who.loginName || ctx.who.email})${ctx.operator ? ", operator" : ""}.`,
          ctx.operator ? `Acting for ${ctx.actor.label}.` : "",
          `${ctx.operator ? ctx.actor.label : "You"} own ${owned.length} of at most ${ctx.cfg.maxSpacesPerUser} spaces in project "${p.name}".`,
        ]
          .filter(Boolean)
          .join(" "),
        data: {
          user_id: ctx.who.userId,
          login_name: ctx.who.loginName,
          operator: ctx.operator,
          acting_for: ctx.actor.label,
          acting_for_user_id: ctx.actor.userId,
          spaces_owned: owned,
          max_spaces: ctx.cfg.maxSpacesPerUser,
          project: p.name,
          issuer: ctx.cfg.issuer,
        },
      };
    },
  },
  {
    name: "create_space",
    title: "Create a space for an app",
    description:
      "Creates a space for one app (or one product) inside the shared Rightful ID project and makes the developer its owner. A space holds the app's sign-in clients (add_app) and its roles (create_roles). Optionally creates roles at the same time.",
    inputSchema: obj(
      {
        space: SPACE,
        name: { type: "string", minLength: 2, maxLength: 100, description: "Readable name, e.g. 'Billing Portal'" },
        roles: { type: "array", maxItems: 50, items: ROLE, description: "Role names to create now (optional), e.g. [\"admin\", \"viewer\"]" },
      },
      ["space", "name"],
    ),
    write: true,
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
    async run(ctx, args) {
      const name = cleanName(args.name, "name");
      const owned = await ownedSpaces(ctx);
      if (owned.length >= ctx.cfg.maxSpacesPerUser) {
        throw new ToolError("limit", `${ctx.operator ? ctx.actor.label : "you"} already own ${owned.length} spaces (limit ${ctx.cfg.maxSpacesPerUser}); ask an admin to raise it`);
      }
      if (await spaceInfo(ctx, args.space)) throw new ToolError("conflict", `the space "${args.space}" already exists; choose another ID (for example prefix it with your team)`);
      try {
        await ctx.api.call(SVC.project, "AddProjectRole", {
          projectId: ctx.cfg.appProjectId,
          roleKey: ownerKey(args.space),
          displayName: name,
          group: `space:${args.space}`,
        });
      } catch (e) {
        if (e instanceof RightfulError && (e.code === "already_exists" || e.status === 409)) {
          throw new ToolError("conflict", `the space "${args.space}" already exists`);
        }
        translate(e);
      }
      await changeRoles(ctx, ctx.actor.userId, [ownerKey(args.space)]);

      const created: string[] = [];
      const failed: string[] = [];
      for (const r of (args.roles ?? []) as string[]) {
        try {
          await ctx.api.call(SVC.project, "AddProjectRole", {
            projectId: ctx.cfg.appProjectId,
            roleKey: roleKey(args.space, r),
            displayName: `${name}: ${r}`,
            group: `space:${args.space}`,
          });
          created.push(r);
        } catch (e) {
          failed.push(`${r}: ${e instanceof Error ? e.message : String(e)}`);
        }
      }
      return {
        text: [
          `Created space "${args.space}" (${name}). Owner: ${ctx.actor.label}.`,
          created.length ? `Roles created: ${created.join(", ")}.` : "",
          failed.length ? `Roles not created: ${failed.join("; ")}.` : "",
          "Next: add_app to register the app's sign-in client.",
        ]
          .filter(Boolean)
          .join(" "),
        data: { space: args.space, name, owner: ctx.actor.label, roles_created: created, roles_failed: failed },
        audit: { space: args.space, detail: `name=${name}; roles=${created.join(",")}` },
      };
    },
  },
  {
    name: "list_my_spaces",
    title: "List my spaces",
    description: "Lists the spaces the developer owns.",
    inputSchema: obj({}, []),
    write: false,
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    async run(ctx) {
      const owned = await ownedSpaces(ctx);
      const roles = await allRoles(ctx);
      const rows = owned.map((s) => ({ space: s, name: roles.find((r) => r.key === ownerKey(s))?.displayName ?? s }));
      return {
        text: rows.length ? rows.map((r) => `- ${r.space} (${r.name})`).join("\n") : "No spaces yet. Use create_space.",
        data: { spaces: rows },
      };
    },
  },
  {
    name: "get_space",
    title: "Show a space",
    description: "Shows one of the developer's spaces: its apps (client IDs, redirect URIs) and its roles.",
    inputSchema: obj({ space: SPACE }, ["space"]),
    write: false,
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    async run(ctx, args) {
      const s = await ownedSpace(ctx, args.space);
      const [apps, roles] = await Promise.all([spaceApps(ctx, args.space), spaceRoles(ctx, args.space)]);
      const data = {
        space: s.space,
        name: s.name,
        project_id: ctx.cfg.appProjectId,
        apps: apps.map((a) => appSummary(a, args.space)),
        roles: roles.map((r) => r.role),
        role_prefix: `${args.space}:`,
        roles_claim: rolesClaim(ctx.cfg.appProjectId),
        issuer: ctx.cfg.issuer,
      };
      return {
        text: [
          `Space "${s.space}" (${s.name})`,
          `Apps: ${data.apps.length ? "" : "none"}`,
          ...data.apps.map((a) => `- ${a.name} [${a.type}] client_id=${a.client_id} redirect_uris=${a.redirect_uris.join(", ") || "-"} (app_id ${a.app_id})`),
          `Roles: ${data.roles.length ? data.roles.join(", ") : "none"} (in tokens as "${args.space}:<role>")`,
        ].join("\n"),
        data,
      };
    },
  },
  {
    name: "add_app",
    title: "Add an app (sign-in client)",
    description:
      "Registers an app in one of the developer's spaces and returns its client ID. Types: web = server-side web app (gets a client secret), spa = browser single-page app (PKCE, no secret), native = mobile/desktop app (PKCE, no secret), api = backend API that checks tokens (gets a secret for token introspection). A client secret is returned only once.",
    inputSchema: obj(
      {
        space: SPACE,
        name: { type: "string", minLength: 2, maxLength: 80, description: "App name, e.g. 'web' or 'admin portal'" },
        type: { type: "string", enum: ["web", "spa", "native", "api"] },
        redirect_uris: { ...URI_LIST, description: "Where Rightful ID sends users back after sign-in (required for web, spa, native)." },
        post_logout_redirect_uris: { ...URI_LIST, description: "Where users go after signing out (optional)." },
        development_mode: { type: "boolean", description: "Allow http://localhost redirect URIs. Use a separate app for local development; default false." },
        access_token_format: { type: "string", enum: ["jwt", "opaque"], description: "jwt (default) lets APIs check tokens locally." },
      },
      ["space", "name", "type"],
    ),
    write: true,
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
    async run(ctx, args) {
      const type = args.type as AppType;
      const short = cleanName(args.name, "name");
      const dev = args.development_mode === true;
      const redirects: string[] = args.redirect_uris ?? [];
      const postLogout: string[] = args.post_logout_redirect_uris ?? [];
      if (type !== "api") {
        if (redirects.length === 0) throw new ArgError("redirect_uris needs at least one URI for web, spa and native apps");
        checkRedirectUris(redirects, type, dev);
        checkRedirectUris(postLogout, type, dev);
      } else if (redirects.length || postLogout.length) {
        throw new ArgError("api apps have no redirect URIs");
      }
      const s = await ownedSpace(ctx, args.space);
      const existing = await spaceApps(ctx, args.space);
      if (existing.length >= MAX_APPS_PER_SPACE) throw new ToolError("limit", `a space can have at most ${MAX_APPS_PER_SPACE} apps`);
      const fullName = `${appPrefix(args.space)}${short}`;
      if (existing.some((a) => a.name === fullName)) throw new ToolError("conflict", `the space already has an app called "${short}"`);

      const body: Record<string, unknown> = { projectId: ctx.cfg.appProjectId, name: fullName };
      if (type === "api") {
        body.apiConfiguration = { authMethodType: "API_AUTH_METHOD_TYPE_BASIC" };
      } else {
        body.oidcConfiguration = {
          redirectUris: redirects,
          postLogoutRedirectUris: postLogout,
          responseTypes: ["OIDC_RESPONSE_TYPE_CODE"],
          grantTypes: type === "spa" ? ["OIDC_GRANT_TYPE_AUTHORIZATION_CODE"] : ["OIDC_GRANT_TYPE_AUTHORIZATION_CODE", "OIDC_GRANT_TYPE_REFRESH_TOKEN"],
          applicationType: APP_TYPE_TO_OIDC[type],
          authMethodType: type === "web" ? "OIDC_AUTH_METHOD_TYPE_BASIC" : "OIDC_AUTH_METHOD_TYPE_NONE",
          version: "OIDC_VERSION_1_0",
          developmentMode: dev,
          accessTokenType: args.access_token_format === "opaque" ? "OIDC_TOKEN_TYPE_BEARER" : "OIDC_TOKEN_TYPE_JWT",
          accessTokenRoleAssertion: true,
          idTokenRoleAssertion: true,
          idTokenUserinfoAssertion: true,
        };
      }
      const r = await ctx.api.call<any>(SVC.app, "CreateApplication", body).catch(translate);
      const conf = r.oidcConfiguration ?? r.apiConfiguration ?? {};
      const clientId: string = conf.clientId ?? "";
      const secret: string = conf.clientSecret ?? "";
      const problems: string[] = (r.oidcConfiguration?.complianceProblems ?? []).map((p: any) => p?.key ?? p?.localizedMessage ?? String(p));
      const ep = endpoints(ctx.cfg.issuer);
      const data: Record<string, unknown> = {
        space: args.space,
        space_name: s.name,
        app_id: r.applicationId,
        type,
        client_id: clientId,
        issuer: ctx.cfg.issuer,
        discovery_url: ep.discovery,
        project_id: ctx.cfg.appProjectId,
        scopes: scopesFor(ctx.cfg.appProjectId, type),
        roles_claim: rolesClaim(ctx.cfg.appProjectId),
        role_prefix: `${args.space}:`,
        redirect_uris: redirects,
        post_logout_redirect_uris: postLogout,
        compliance_problems: problems,
        for_developer: ctx.actor.label,
      };
      if (secret) data.client_secret = secret;
      return {
        text: [
          `Created ${type} app "${short}" in space "${args.space}"${ctx.operator ? ` for ${ctx.actor.label}` : ""}.`,
          `client_id: ${clientId}`,
          secret ? `client_secret: ${secret}\n${secretNote}${ctx.operator ? ` Give it only to ${ctx.actor.label}.` : ""}` : type === "api" ? "" : "No client secret: this app must use PKCE.",
          `issuer: ${ctx.cfg.issuer}`,
          `scopes: ${data.scopes}`,
          `Roles arrive in the "${rolesClaim(ctx.cfg.appProjectId)}" claim; use only keys starting with "${args.space}:".`,
          problems.length ? `Warnings from Rightful ID: ${problems.join("; ")}` : "",
          `Next: get_connect_guide with space=${args.space} and app_id=${r.applicationId} (framework: ${defaultFramework(type)} or another).`,
        ]
          .filter(Boolean)
          .join("\n"),
        data,
        audit: { space: args.space, appId: r.applicationId, detail: `type=${type}; redirects=${redirects.join(" ")}; dev=${dev}` },
      };
    },
  },
  {
    name: "update_redirect_uris",
    title: "Change redirect URIs",
    description: "Adds or removes redirect URIs and sign-out URIs of a web, spa or native app in one of the developer's spaces.",
    inputSchema: obj(
      {
        space: SPACE,
        app_id: APP_ID,
        add: URI_LIST,
        remove: URI_LIST,
        add_post_logout: URI_LIST,
        remove_post_logout: URI_LIST,
        development_mode: { type: "boolean", description: "Set development mode on or off (needed for http://localhost)." },
      },
      ["space", "app_id"],
    ),
    write: true,
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    async run(ctx, args) {
      await ownedSpace(ctx, args.space);
      const app = appSummary(await ownedApp(ctx, args.space, args.app_id), args.space);
      if (app.type !== "web" && app.type !== "spa" && app.type !== "native") throw new ArgError(`${app.type} apps have no redirect URIs`);
      const dev = typeof args.development_mode === "boolean" ? args.development_mode : app.development_mode;
      const apply = (cur: string[], add: string[] = [], remove: string[] = []) => {
        const out = cur.filter((u) => !remove.includes(u));
        for (const u of add) if (!out.includes(u)) out.push(u);
        return out;
      };
      const redirects = apply(app.redirect_uris, args.add, args.remove);
      const postLogout = apply(app.post_logout_redirect_uris, args.add_post_logout, args.remove_post_logout);
      if (redirects.length === 0) throw new ArgError("an app needs at least one redirect URI");
      if (redirects.length > 20 || postLogout.length > 20) throw new ArgError("at most 20 URIs of each kind");
      if (postLogout.length === 0 && app.post_logout_redirect_uris.length > 0) {
        throw new ArgError("removing the last sign-out URI isn't supported here; ask an admin to do it in the console");
      }
      checkRedirectUris(redirects, app.type, dev);
      checkRedirectUris(postLogout, app.type, dev);
      const oidc: Record<string, unknown> = { redirectUris: redirects, developmentMode: dev };
      if (postLogout.length) oidc.postLogoutRedirectUris = postLogout;
      await ctx.api
        .call(SVC.app, "UpdateApplication", { applicationId: args.app_id, projectId: ctx.cfg.appProjectId, oidcConfiguration: oidc })
        .catch(translate);
      return {
        text: `Updated "${app.name}". Redirect URIs: ${redirects.join(", ")}. Sign-out URIs: ${postLogout.join(", ") || "none"}. Development mode: ${dev}.`,
        data: { app_id: args.app_id, redirect_uris: redirects, post_logout_redirect_uris: postLogout, development_mode: dev },
        audit: { space: args.space, appId: args.app_id, detail: `redirects=${redirects.join(" ")}; dev=${dev}` },
      };
    },
  },
  {
    name: "rotate_client_secret",
    title: "New client secret",
    description: "Creates a new client secret for a web or api app in one of the developer's spaces and returns it once. The old secret stops working immediately.",
    inputSchema: obj({ space: SPACE, app_id: APP_ID }, ["space", "app_id"]),
    write: true,
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: false, openWorldHint: false },
    async run(ctx, args) {
      await ownedSpace(ctx, args.space);
      const app = appSummary(await ownedApp(ctx, args.space, args.app_id), args.space);
      const confidential = app.type === "api" || (app.type === "web" && app.auth_method !== "OIDC_AUTH_METHOD_TYPE_NONE");
      if (!confidential) throw new ArgError(`"${app.name}" is a ${app.type} app without a client secret`);
      const r = await ctx.api
        .call<{ clientSecret?: string }>(SVC.app, "GenerateClientSecret", { applicationId: args.app_id, projectId: ctx.cfg.appProjectId })
        .catch(translate);
      if (!r.clientSecret) throw new Error("Rightful ID did not return a secret");
      return {
        text: `New secret for "${app.name}" (client_id ${app.client_id}):\nclient_secret: ${r.clientSecret}\nThe old secret no longer works. ${secretNote}${ctx.operator ? ` Give it only to ${ctx.actor.label}.` : ""}`,
        data: { app_id: args.app_id, client_id: app.client_id, client_secret: r.clientSecret },
        audit: { space: args.space, appId: args.app_id },
      };
    },
  },
  {
    name: "create_roles",
    title: "Create roles",
    description: "Adds roles to one of the developer's spaces. Users get them with assign_roles; apps read them from the token as \"<space>:<role>\".",
    inputSchema: obj({ space: SPACE, roles: { type: "array", minItems: 1, maxItems: 50, items: ROLE } }, ["space", "roles"]),
    write: true,
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    async run(ctx, args) {
      const s = await ownedSpace(ctx, args.space);
      const created: string[] = [];
      const existed: string[] = [];
      const failed: string[] = [];
      for (const r of args.roles as string[]) {
        try {
          await ctx.api.call(SVC.project, "AddProjectRole", {
            projectId: ctx.cfg.appProjectId,
            roleKey: roleKey(args.space, r),
            displayName: `${s.name}: ${r}`,
            group: `space:${args.space}`,
          });
          created.push(r);
        } catch (e) {
          if (e instanceof RightfulError && (e.code === "already_exists" || e.status === 409)) existed.push(r);
          else failed.push(`${r}: ${e instanceof Error ? e.message : String(e)}`);
        }
      }
      return {
        text: [
          created.length ? `Created: ${created.join(", ")}.` : "",
          existed.length ? `Already there: ${existed.join(", ")}.` : "",
          failed.length ? `Failed: ${failed.join("; ")}.` : "",
        ]
          .filter(Boolean)
          .join(" "),
        data: { created, already_existed: existed, failed },
        audit: { space: args.space, target: created.join(","), detail: failed.length ? `failed=${failed.length}` : undefined },
      };
    },
  },
  {
    name: "list_roles",
    title: "List roles",
    description: "Lists the roles of one of the developer's spaces.",
    inputSchema: obj({ space: SPACE }, ["space"]),
    write: false,
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    async run(ctx, args) {
      await ownedSpace(ctx, args.space);
      const roles = await spaceRoles(ctx, args.space);
      return {
        text: roles.length ? roles.map((r) => `- ${r.role} (token key ${r.key})`).join("\n") : "No roles yet. Use create_roles.",
        data: { roles: roles.map((r) => ({ role: r.role, token_key: r.key })) },
      };
    },
  },
  {
    name: "assign_roles",
    title: "Give a user roles",
    description: "Gives a user one or more roles in one of the developer's spaces (adds to roles they already have).",
    inputSchema: obj({ space: SPACE, user: USER_REF, roles: { type: "array", minItems: 1, maxItems: 50, items: ROLE } }, ["space", "user", "roles"]),
    write: true,
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    async run(ctx, args) {
      await ownedSpace(ctx, args.space);
      const known = new Set((await spaceRoles(ctx, args.space)).map((r) => r.role));
      const unknown = (args.roles as string[]).filter((k) => !known.has(k));
      if (unknown.length) throw new ArgError(`these roles don't exist in the space: ${unknown.join(", ")} (use create_roles first)`);
      const user = await resolveUser(ctx, args.user);
      const all = await changeRoles(ctx, user.userId, (args.roles as string[]).map((r) => roleKey(args.space, r)));
      const mine = all.filter((k) => k.startsWith(`${args.space}:`) && k !== ownerKey(args.space)).map((k) => k.slice(args.space.length + 1));
      return {
        text: `${user.label} now has these roles in "${args.space}": ${mine.join(", ")}.`,
        data: { user_id: user.userId, user: user.label, roles: mine },
        audit: { space: args.space, target: `${user.userId}:+${(args.roles as string[]).join(",")}` },
      };
    },
  },
  {
    name: "revoke_roles",
    title: "Take roles from a user",
    description: "Removes one or more roles from a user in one of the developer's spaces. Roles in other spaces are not touched.",
    inputSchema: obj({ space: SPACE, user: USER_REF, roles: { type: "array", minItems: 1, maxItems: 50, items: ROLE } }, ["space", "user", "roles"]),
    write: true,
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false },
    async run(ctx, args) {
      await ownedSpace(ctx, args.space);
      const user = await resolveUser(ctx, args.user);
      const all = await changeRoles(ctx, user.userId, [], (args.roles as string[]).map((r) => roleKey(args.space, r)));
      const mine = all.filter((k) => k.startsWith(`${args.space}:`) && k !== ownerKey(args.space)).map((k) => k.slice(args.space.length + 1));
      return {
        text: mine.length ? `${user.label} now has in "${args.space}": ${mine.join(", ")}.` : `${user.label} has no roles left in "${args.space}".`,
        data: { user_id: user.userId, user: user.label, roles: mine },
        audit: { space: args.space, target: `${user.userId}:-${(args.roles as string[]).join(",")}` },
      };
    },
  },
  {
    name: "list_role_assignments",
    title: "Who has which role",
    description: "Lists the users who have roles in one of the developer's spaces, and the space's owners.",
    inputSchema: obj({ space: SPACE }, ["space"]),
    write: false,
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    async run(ctx, args) {
      await ownedSpace(ctx, args.space);
      const rows = await listAll(ctx, SVC.authz, "ListAuthorizations", { filters: [{ projectId: { id: ctx.cfg.appProjectId } }] }, "authorizations");
      const prefix = `${args.space}:`;
      const out = rows
        .filter((a) => a?.project?.id === ctx.cfg.appProjectId)
        .map((a) => {
          const keys = keysOf(a).filter((k) => k.startsWith(prefix));
          return {
            user_id: a.user?.id ?? "",
            login_name: a.user?.preferredLoginName ?? "",
            owner: keys.includes(ownerKey(args.space)),
            roles: keys.filter((k) => k !== ownerKey(args.space)).map((k) => k.slice(prefix.length)),
          };
        })
        .filter((x) => x.owner || x.roles.length);
      return {
        text: out.length
          ? out.map((x) => `- ${x.login_name || x.user_id}${x.owner ? " (owner)" : ""}: ${x.roles.join(", ") || "-"}`).join("\n")
          : "Nobody has a role in this space yet.",
        data: { assignments: out },
      };
    },
  },
  {
    name: "add_space_owner",
    title: "Add a co-owner",
    description: "Makes a colleague a co-owner of one of the developer's spaces.",
    inputSchema: obj({ space: SPACE, user: USER_REF }, ["space", "user"]),
    write: true,
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    async run(ctx, args) {
      await ownedSpace(ctx, args.space);
      const user = await resolveUser(ctx, args.user);
      if (ctx.cfg.allowedOrgIds.length && user.orgId !== undefined && !ctx.cfg.allowedOrgIds.includes(user.orgId)) {
        throw new ToolError("denied", `${user.label} is not in an organisation whose users may own spaces`);
      }
      if ((await ownedSpaces(ctx, user.userId)).includes(args.space)) return { text: `${user.label} is already an owner.`, data: { user_id: user.userId } };
      await changeRoles(ctx, user.userId, [ownerKey(args.space)]);
      return {
        text: `${user.label} is now a co-owner of "${args.space}".`,
        data: { user_id: user.userId, user: user.label },
        audit: { space: args.space, target: user.userId },
      };
    },
  },
  {
    name: "get_connect_guide",
    title: "How to connect an app",
    description:
      "Returns the settings, steps and code to connect an app in one of the developer's spaces to Rightful ID for sign-in and roles. Frameworks: nextjs, express, react-spa, python, go, api (backend token checks), generic.",
    inputSchema: obj({ space: SPACE, app_id: APP_ID, framework: { type: "string", enum: [...FRAMEWORKS] } }, ["space", "app_id"]),
    write: false,
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    async run(ctx, args) {
      const s = await ownedSpace(ctx, args.space);
      const app = appSummary(await ownedApp(ctx, args.space, args.app_id), args.space);
      if (app.type === "unknown") throw new ArgError("guides exist for OIDC and API apps only");
      const framework = args.framework ?? defaultFramework(app.type);
      const guide = buildGuide({
        issuer: ctx.cfg.issuer,
        projectId: ctx.cfg.appProjectId,
        spaceId: args.space,
        spaceName: s.name,
        appName: app.name,
        appType: app.type,
        clientId: app.client_id,
        redirectUris: app.redirect_uris,
        postLogoutRedirectUris: app.post_logout_redirect_uris,
        framework,
      });
      return { text: guide, data: { space: args.space, app_id: args.app_id, framework } };
    },
  },
];

export const TOOL_INDEX: Map<string, Tool> = new Map(TOOLS.map((t) => [t.name, t]));
