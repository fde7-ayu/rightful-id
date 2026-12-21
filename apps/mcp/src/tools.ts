// The MCP tools. Each developer app gets its own new project in the apps
// organisation (Rightful Labs, APPS_ORG_ID). Every tool that touches a project
// first checks that the acting developer is a PROJECT_OWNER of it, that it
// lives in the apps organisation and that it isn't a protected project.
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

const OWNER_ROLE = "PROJECT_OWNER";
const ID = { type: "string", pattern: "^[0-9]{6,32}$", description: "Rightful ID numeric ID" } as const;
const ROLE_KEY = { type: "string", pattern: "^[A-Za-z0-9_.:-]{1,100}$", description: "Role key, e.g. admin, billing.viewer" } as const;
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
const MAX_APPS_PER_PROJECT = 20;

const APP_TYPE_TO_OIDC: Record<string, string> = {
  web: "OIDC_APP_TYPE_WEB",
  spa: "OIDC_APP_TYPE_USER_AGENT",
  native: "OIDC_APP_TYPE_NATIVE",
};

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
      throw new Error(`the MCP service account was refused by Rightful ID (${e.code}); an admin needs to check its setup`);
    }
  }
  throw e;
}

const ownerWord = (ctx: ToolCtx) => (ctx.operator ? `${ctx.actor.label} owns` : "you own");

// The MCP's own project and any listed in PROTECTED_PROJECT_IDS are never managed here.
const isProtected = (cfg: Config, projectId: string) => projectId === cfg.mcpProjectId || cfg.protectedProjectIds.includes(projectId);

async function getProject(ctx: ToolCtx, projectId: string): Promise<any> {
  try {
    const r = await ctx.api.call<{ project?: any }>(SVC.project, "GetProject", { projectId });
    if (!r.project) throw new ToolError("not_found", `project ${projectId} not found`);
    return r.project;
  } catch (e) {
    translate(e);
  }
}

async function isOwner(ctx: ToolCtx, projectId: string, userId: string): Promise<boolean> {
  const r = await ctx.api.call<{ administrators?: any[] }>(SVC.admins, "ListAdministrators", {
    pagination: { limit: 50 },
    filters: [{ inUserIdsFilter: { ids: [userId] } }, { resource: { projectId } }],
  });
  return (r.administrators ?? []).some(
    (a) => a?.project?.id === projectId && Array.isArray(a.roles) && a.roles.includes(OWNER_ROLE),
  );
}

// Returns the project if the caller owns it; throws otherwise. The same
// message is used for "not yours" and "not found" so IDs can't be probed.
async function ownedProject(ctx: ToolCtx, projectId: string): Promise<any> {
  const denied = new ToolError("denied", `project ${projectId} was not found among the projects ${ownerWord(ctx)}`);
  let project: any;
  try {
    project = await getProject(ctx, projectId);
  } catch (e) {
    if (e instanceof ToolError && e.kind === "not_found") throw denied;
    throw e;
  }
  if (project.organizationId !== ctx.cfg.appsOrgId || isProtected(ctx.cfg, projectId)) throw denied;
  if (!(await isOwner(ctx, projectId, ctx.actor.userId).catch(translate))) throw denied;
  return project;
}

async function listApps(ctx: ToolCtx, projectId: string): Promise<any[]> {
  const r = await ctx.api
    .call<{ applications?: any[] }>(SVC.app, "ListApplications", {
      pagination: { limit: 100 },
      filters: [{ projectIdFilter: { projectId } }],
    })
    .catch(translate);
  return r.applications ?? [];
}

async function ownedApp(ctx: ToolCtx, projectId: string, appId: string): Promise<any> {
  const app = (await listApps(ctx, projectId)).find((a) => a.applicationId === appId);
  if (!app) throw new ToolError("not_found", `app ${appId} is not in project ${projectId}`);
  return app;
}

function appSummary(a: any) {
  const o = a.oidcConfiguration;
  const typeName = o
    ? o.applicationType === "OIDC_APP_TYPE_USER_AGENT"
      ? "spa"
      : o.applicationType === "OIDC_APP_TYPE_NATIVE"
        ? "native"
        : "web"
    : a.apiConfiguration
      ? "api"
      : a.samlConfiguration
        ? "saml"
        : "unknown";
  return {
    app_id: a.applicationId,
    name: a.name,
    type: typeName as AppType | "saml" | "unknown",
    state: a.state,
    client_id: o?.clientId ?? a.apiConfiguration?.clientId ?? "",
    redirect_uris: o?.redirectUris ?? [],
    post_logout_redirect_uris: o?.postLogoutRedirectUris ?? [],
    development_mode: o?.developmentMode ?? false,
    access_token_type: o?.accessTokenType === "OIDC_TOKEN_TYPE_JWT" ? "jwt" : o ? "opaque" : undefined,
  };
}

async function listRoles(ctx: ToolCtx, projectId: string): Promise<any[]> {
  const r = await ctx.api
    .call<{ projectRoles?: any[] }>(SVC.project, "ListProjectRoles", { projectId, pagination: { limit: 500 } })
    .catch(translate);
  return (r.projectRoles ?? []).map((x) => ({ key: x.key, display_name: x.displayName ?? "", group: x.group ?? "" }));
}

export async function resolveUser(ctx: { api: RightfulClient; who: Identity; cfg: Config }, ref: string): Promise<Actor> {
  const v = ref.trim();
  if (v.toLowerCase() === "me") return { userId: ctx.who.userId, label: ctx.who.loginName || ctx.who.email, orgId: ctx.who.orgId };
  if (/^[0-9]{6,32}$/.test(v)) return { userId: v, label: v };
  const u = await ctx.api.findUserByLoginName(v, ctx.cfg.appsOrgId).catch(translate);
  if (!u) {
    throw new ToolError(
      "not_found",
      `no Rightful ID user has the login name "${v}". Ask them for their exact login name or user ID (shown in My Account).`,
    );
  }
  return { userId: u.id, label: u.loginName, orgId: u.orgId };
}

async function ownedProjects(ctx: ToolCtx): Promise<{ project_id: string; name: string }[]> {
  const r = await ctx.api
    .call<{ administrators?: any[] }>(SVC.admins, "ListAdministrators", {
      pagination: { limit: 200 },
      filters: [{ inUserIdsFilter: { ids: [ctx.actor.userId] } }, { role: { roleKey: OWNER_ROLE } }],
    })
    .catch(translate);
  const seen = new Set<string>();
  const out: { project_id: string; name: string }[] = [];
  for (const a of r.administrators ?? []) {
    const p = a?.project;
    if (!p?.id || p.organizationId !== ctx.cfg.appsOrgId || isProtected(ctx.cfg, p.id) || seen.has(p.id)) continue;
    if (!(a.roles ?? []).includes(OWNER_ROLE)) continue;
    seen.add(p.id);
    out.push({ project_id: p.id, name: p.name ?? "" });
  }
  return out.sort((x, y) => x.name.localeCompare(y.name));
}

async function findAuthorization(ctx: ToolCtx, projectId: string, userId: string): Promise<any | undefined> {
  const r = await ctx.api
    .call<{ authorizations?: any[] }>(SVC.authz, "ListAuthorizations", {
      pagination: { limit: 10 },
      filters: [{ projectId: { id: projectId } }, { inUserIds: { ids: [userId] } }],
    })
    .catch(translate);
  return (r.authorizations ?? []).find(
    (a) => a?.user?.id === userId && a?.project?.id === projectId && (!a.organization?.id || a.organization.id === ctx.cfg.appsOrgId),
  );
}

const secretNote =
  "This secret is shown once and is not stored by the MCP server. Put it in your secret manager or deployment variables now; never commit it or put it in browser or mobile code. If it is lost or leaked, use rotate_client_secret.";

// ---------- tools ----------

export const TOOLS: Tool[] = [
  {
    name: "whoami",
    title: "Who am I",
    description: "Shows which Rightful ID account you are signed in with (and, for operators, the developer you act for), how many projects are owned and the limits.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    write: false,
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    async run(ctx) {
      const owned = await ownedProjects(ctx);
      const data = {
        user_id: ctx.who.userId,
        login_name: ctx.who.loginName,
        email: ctx.who.email,
        name: ctx.who.name,
        organization_id: ctx.who.orgId,
        operator: ctx.operator,
        acting_for: ctx.actor.label,
        acting_for_user_id: ctx.actor.userId,
        projects_owned: owned.length,
        max_projects: ctx.cfg.maxProjectsPerUser,
        issuer: ctx.cfg.issuer,
      };
      return {
        text: [
          `Signed in as ${ctx.who.name || ctx.who.loginName} (${ctx.who.loginName || ctx.who.email})${ctx.operator ? `, acting for ${ctx.actor.label}` : ""}.`,
          `${ctx.operator ? ctx.actor.label : "You"} own${ctx.operator ? "s" : ""} ${owned.length} of at most ${ctx.cfg.maxProjectsPerUser} projects.`,
        ].join(" "),
        data,
      };
    },
  },
  {
    name: "create_project",
    title: "Create a project",
    description:
      "Creates a new Rightful ID project for your app (in the Rightful Labs organisation) and makes you its owner. A project holds your app's sign-in clients (add_app) and its roles. Optionally creates roles at the same time.",
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string", minLength: 2, maxLength: 100, description: "Project name, e.g. 'Billing Portal'. Must be unique; prefix with your team if needed." },
        require_role_to_sign_in: {
          type: "boolean",
          description: "If true, only users who have at least one role on this project can sign in to its apps. Default false.",
        },
        roles: {
          type: "array",
          maxItems: 50,
          description: "Roles to create now (optional).",
          items: {
            type: "object",
            properties: { key: ROLE_KEY, display_name: { type: "string", maxLength: 200 }, group: { type: "string", maxLength: 200 } },
            required: ["key"],
            additionalProperties: false,
          },
        },
      },
      required: ["name"],
      additionalProperties: false,
    },
    write: true,
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
    async run(ctx, args) {
      const name = cleanName(args.name, "name");
      const owned = await ownedProjects(ctx);
      if (owned.length >= ctx.cfg.maxProjectsPerUser) {
        throw new ToolError("limit", `you already own ${owned.length} projects (limit ${ctx.cfg.maxProjectsPerUser}); ask an admin to raise it`);
      }
      let projectId: string;
      try {
        const r = await ctx.api.call<{ projectId: string }>(SVC.project, "CreateProject", {
          organizationId: ctx.cfg.appsOrgId,
          name,
          projectRoleAssertion: true,
          authorizationRequired: args.require_role_to_sign_in === true,
          projectAccessRequired: false,
        });
        projectId = r.projectId;
      } catch (e) {
        if (e instanceof RightfulError && (e.code === "already_exists" || e.status === 409)) {
          throw new ToolError("conflict", `a project named "${name}" already exists; choose another name (for example prefix it with your team)`);
        }
        translate(e);
      }
      if (!projectId) throw new Error("Rightful ID did not return a project ID");

      try {
        await ctx.api.call(SVC.admins, "CreateAdministrator", {
          userId: ctx.actor.userId,
          resource: { projectId },
          roles: [OWNER_ROLE],
        });
      } catch (e) {
        // Don't leave a project nobody owns: undo the creation.
        await ctx.api.call(SVC.project, "DeleteProject", { projectId }).catch(() => undefined);
        translate(e);
      }

      const created: string[] = [];
      const failed: string[] = [];
      for (const r of (args.roles ?? []) as any[]) {
        try {
          await ctx.api.call(SVC.project, "AddProjectRole", {
            projectId,
            roleKey: r.key,
            displayName: cleanName(r.display_name ?? r.key, "display_name"),
            ...(r.group ? { group: cleanName(r.group, "group") } : {}),
          });
          created.push(r.key);
        } catch (e) {
          failed.push(`${r.key}: ${e instanceof Error ? e.message : String(e)}`);
        }
      }
      return {
        text: [
          `Created project "${name}" (ID ${projectId}). ${ctx.operator ? ctx.actor.label + " is" : "You are"} its owner.`,
          created.length ? `Roles created: ${created.join(", ")}.` : "",
          failed.length ? `Roles not created: ${failed.join("; ")}.` : "",
          "Next: add_app to register your app's sign-in client.",
        ]
          .filter(Boolean)
          .join(" "),
        data: { project_id: projectId, name, roles_created: created, roles_failed: failed },
        audit: { projectId, detail: `name=${name}; roles=${created.join(",")}` },
      };
    },
  },
  {
    name: "list_my_projects",
    title: "List my projects",
    description: "Lists the Rightful ID projects you own (that this server manages).",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    write: false,
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    async run(ctx) {
      const owned = await ownedProjects(ctx);
      return {
        text: owned.length ? owned.map((p) => `- ${p.name} (ID ${p.project_id})`).join("\n") : `${ctx.operator ? ctx.actor.label + " doesn't" : "You don't"} own any projects yet. Use create_project.`,
        data: { projects: owned },
      };
    },
  },
  {
    name: "get_project",
    title: "Show a project",
    description: "Shows one of your projects: its apps (client IDs, redirect URIs) and its roles.",
    inputSchema: { type: "object", properties: { project_id: ID }, required: ["project_id"], additionalProperties: false },
    write: false,
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    async run(ctx, args) {
      const p = await ownedProject(ctx, args.project_id);
      const [apps, roles] = await Promise.all([listApps(ctx, args.project_id), listRoles(ctx, args.project_id)]);
      const data = {
        project_id: p.projectId ?? args.project_id,
        name: p.name,
        state: p.state,
        require_role_to_sign_in: !!p.authorizationRequired,
        roles_in_tokens: !!p.projectRoleAssertion,
        apps: apps.map(appSummary),
        roles,
        issuer: ctx.cfg.issuer,
        roles_claim: rolesClaim(args.project_id),
      };
      const lines = [
        `Project "${p.name}" (ID ${data.project_id})`,
        `Apps: ${data.apps.length ? "" : "none"}`,
        ...data.apps.map((a) => `- ${a.name} [${a.type}] client_id=${a.client_id} redirect_uris=${a.redirect_uris.join(", ") || "-"} (app_id ${a.app_id})`),
        `Roles: ${roles.length ? roles.map((r) => r.key).join(", ") : "none"}`,
      ];
      return { text: lines.join("\n"), data };
    },
  },
  {
    name: "add_app",
    title: "Add an app (sign-in client)",
    description:
      "Registers an app in one of your projects and returns its client ID. Types: web = server-side web app (gets a client secret), spa = browser single-page app (PKCE, no secret), native = mobile/desktop app (PKCE, no secret), api = backend API that checks tokens (gets a secret for token introspection). A client secret is returned only once.",
    inputSchema: {
      type: "object",
      properties: {
        project_id: ID,
        name: { type: "string", minLength: 2, maxLength: 100, description: "App name, e.g. 'Billing Portal web'" },
        type: { type: "string", enum: ["web", "spa", "native", "api"] },
        redirect_uris: { ...URI_LIST, description: "Where Rightful ID sends users back after sign-in (required for web, spa, native)." },
        post_logout_redirect_uris: { ...URI_LIST, description: "Where users go after signing out (optional)." },
        development_mode: {
          type: "boolean",
          description: "Allow http://localhost redirect URIs. Use a separate app for local development; default false.",
        },
        access_token_format: { type: "string", enum: ["jwt", "opaque"], description: "jwt (default) lets APIs check tokens locally." },
      },
      required: ["project_id", "name", "type"],
      additionalProperties: false,
    },
    write: true,
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
    async run(ctx, args) {
      const type = args.type as AppType;
      const name = cleanName(args.name, "name");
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

      const project = await ownedProject(ctx, args.project_id);
      const existing = await listApps(ctx, args.project_id);
      if (existing.length >= MAX_APPS_PER_PROJECT) throw new ToolError("limit", `a project can have at most ${MAX_APPS_PER_PROJECT} apps`);

      const body: Record<string, unknown> = { projectId: args.project_id, name };
      if (type === "api") {
        body.apiConfiguration = { authMethodType: "API_AUTH_METHOD_TYPE_BASIC" };
      } else {
        body.oidcConfiguration = {
          redirectUris: redirects,
          postLogoutRedirectUris: postLogout,
          responseTypes: ["OIDC_RESPONSE_TYPE_CODE"],
          grantTypes:
            type === "spa"
              ? ["OIDC_GRANT_TYPE_AUTHORIZATION_CODE"]
              : ["OIDC_GRANT_TYPE_AUTHORIZATION_CODE", "OIDC_GRANT_TYPE_REFRESH_TOKEN"],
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
        project_id: args.project_id,
        project_name: project.name,
        app_id: r.applicationId,
        type,
        client_id: clientId,
        issuer: ctx.cfg.issuer,
        discovery_url: ep.discovery,
        scopes: scopesFor(args.project_id, type),
        roles_claim: rolesClaim(args.project_id),
        redirect_uris: redirects,
        post_logout_redirect_uris: postLogout,
        compliance_problems: problems,
      };
      if (secret) data.client_secret = secret;

      const text = [
        `Created ${type} app "${name}" in project "${project.name}".`,
        `client_id: ${clientId}`,
        secret ? `client_secret: ${secret}\n${secretNote}` : type === "api" ? "" : "No client secret: this app must use PKCE.",
        `issuer: ${ctx.cfg.issuer}`,
        `scopes: ${data.scopes}`,
        problems.length ? `Warnings from Rightful ID: ${problems.join("; ")}` : "",
        `Next: get_connect_guide with project_id=${args.project_id} and app_id=${r.applicationId} for code (framework: ${defaultFramework(type)} or another).`,
      ]
        .filter(Boolean)
        .join("\n");
      return {
        text,
        data,
        audit: { projectId: args.project_id, appId: r.applicationId, detail: `type=${type}; redirects=${redirects.join(" ")}; dev=${dev}` },
      };
    },
  },
  {
    name: "update_redirect_uris",
    title: "Change redirect URIs",
    description: "Adds or removes redirect URIs and sign-out URIs of one of your web, spa or native apps.",
    inputSchema: {
      type: "object",
      properties: {
        project_id: ID,
        app_id: ID,
        add: URI_LIST,
        remove: URI_LIST,
        add_post_logout: URI_LIST,
        remove_post_logout: URI_LIST,
        development_mode: { type: "boolean", description: "Set development mode on or off (needed for http://localhost)." },
      },
      required: ["project_id", "app_id"],
      additionalProperties: false,
    },
    write: true,
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    async run(ctx, args) {
      await ownedProject(ctx, args.project_id);
      const app = appSummary(await ownedApp(ctx, args.project_id, args.app_id));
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
        throw new ArgError("removing the last sign-out URI isn't supported here; ask a project owner to do it in the console");
      }
      checkRedirectUris(redirects, app.type, dev);
      checkRedirectUris(postLogout, app.type, dev);

      const oidc: Record<string, unknown> = { redirectUris: redirects, developmentMode: dev };
      if (postLogout.length) oidc.postLogoutRedirectUris = postLogout;
      await ctx.api
        .call(SVC.app, "UpdateApplication", { applicationId: args.app_id, projectId: args.project_id, oidcConfiguration: oidc })
        .catch(translate);
      return {
        text: `Updated "${app.name}". Redirect URIs: ${redirects.join(", ")}. Sign-out URIs: ${postLogout.join(", ") || "none"}. Development mode: ${dev}.`,
        data: { app_id: args.app_id, redirect_uris: redirects, post_logout_redirect_uris: postLogout, development_mode: dev },
        audit: { projectId: args.project_id, appId: args.app_id, detail: `redirects=${redirects.join(" ")}; dev=${dev}` },
      };
    },
  },
  {
    name: "rotate_client_secret",
    title: "New client secret",
    description:
      "Creates a new client secret for one of your web or api apps and returns it once. The old secret stops working immediately, so update your deployment right away.",
    inputSchema: {
      type: "object",
      properties: { project_id: ID, app_id: ID },
      required: ["project_id", "app_id"],
      additionalProperties: false,
    },
    write: true,
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: false, openWorldHint: false },
    async run(ctx, args) {
      await ownedProject(ctx, args.project_id);
      const raw = await ownedApp(ctx, args.project_id, args.app_id);
      const app = appSummary(raw);
      const confidential =
        app.type === "api" || (app.type === "web" && raw.oidcConfiguration?.authMethodType !== "OIDC_AUTH_METHOD_TYPE_NONE");
      if (!confidential) throw new ArgError(`"${app.name}" is a ${app.type} app without a client secret`);
      const r = await ctx.api
        .call<{ clientSecret?: string }>(SVC.app, "GenerateClientSecret", { applicationId: args.app_id, projectId: args.project_id })
        .catch(translate);
      if (!r.clientSecret) throw new Error("Rightful ID did not return a secret");
      return {
        text: `New secret for "${app.name}" (client_id ${app.client_id}):\nclient_secret: ${r.clientSecret}\nThe old secret no longer works. ${secretNote}`,
        data: { app_id: args.app_id, client_id: app.client_id, client_secret: r.clientSecret },
        audit: { projectId: args.project_id, appId: args.app_id },
      };
    },
  },
  {
    name: "create_roles",
    title: "Create roles",
    description: "Adds roles to one of your projects. Users get roles with assign_roles; your app reads them from the token.",
    inputSchema: {
      type: "object",
      properties: {
        project_id: ID,
        roles: {
          type: "array",
          minItems: 1,
          maxItems: 50,
          items: {
            type: "object",
            properties: { key: ROLE_KEY, display_name: { type: "string", maxLength: 200 }, group: { type: "string", maxLength: 200 } },
            required: ["key"],
            additionalProperties: false,
          },
        },
      },
      required: ["project_id", "roles"],
      additionalProperties: false,
    },
    write: true,
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    async run(ctx, args) {
      await ownedProject(ctx, args.project_id);
      const created: string[] = [];
      const existed: string[] = [];
      const failed: string[] = [];
      for (const r of args.roles as any[]) {
        try {
          await ctx.api.call(SVC.project, "AddProjectRole", {
            projectId: args.project_id,
            roleKey: r.key,
            displayName: cleanName(r.display_name ?? r.key, "display_name"),
            ...(r.group ? { group: cleanName(r.group, "group") } : {}),
          });
          created.push(r.key);
        } catch (e) {
          if (e instanceof RightfulError && (e.code === "already_exists" || e.status === 409)) existed.push(r.key);
          else failed.push(`${r.key}: ${e instanceof Error ? e.message : String(e)}`);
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
        audit: { projectId: args.project_id, target: created.join(","), detail: failed.length ? `failed=${failed.length}` : undefined },
      };
    },
  },
  {
    name: "list_roles",
    title: "List roles",
    description: "Lists the roles of one of your projects.",
    inputSchema: { type: "object", properties: { project_id: ID }, required: ["project_id"], additionalProperties: false },
    write: false,
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    async run(ctx, args) {
      await ownedProject(ctx, args.project_id);
      const roles = await listRoles(ctx, args.project_id);
      return {
        text: roles.length ? roles.map((r) => `- ${r.key}${r.display_name ? ` (${r.display_name})` : ""}`).join("\n") : "No roles yet. Use create_roles.",
        data: { roles },
      };
    },
  },
  {
    name: "assign_roles",
    title: "Give a user roles",
    description: "Gives a user one or more roles on one of your projects (adds to any roles they already have).",
    inputSchema: {
      type: "object",
      properties: { project_id: ID, user: USER_REF, roles: { type: "array", minItems: 1, maxItems: 50, items: ROLE_KEY } },
      required: ["project_id", "user", "roles"],
      additionalProperties: false,
    },
    write: true,
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    async run(ctx, args) {
      await ownedProject(ctx, args.project_id);
      const known = new Set((await listRoles(ctx, args.project_id)).map((r) => r.key));
      const unknown = (args.roles as string[]).filter((k) => !known.has(k));
      if (unknown.length) throw new ArgError(`these roles don't exist in the project: ${unknown.join(", ")} (use create_roles first)`);
      const user = await resolveUser(ctx, args.user);
      const existing = await findAuthorization(ctx, args.project_id, user.userId);
      let roles: string[];
      if (existing) {
        const cur: string[] = (existing.roles ?? []).map((r: any) => r.key);
        roles = [...new Set([...cur, ...args.roles])];
        if (roles.length !== cur.length) {
          await ctx.api.call(SVC.authz, "UpdateAuthorization", { id: existing.id, roleKeys: roles }).catch(translate);
        }
      } else {
        roles = [...new Set(args.roles as string[])];
        await ctx.api
          .call(SVC.authz, "CreateAuthorization", {
            userId: user.userId,
            projectId: args.project_id,
            organizationId: ctx.cfg.appsOrgId,
            roleKeys: roles,
          })
          .catch(translate);
      }
      return {
        text: `${user.label} now has these roles on the project: ${roles.join(", ")}.`,
        data: { user_id: user.userId, user: user.label, roles },
        audit: { projectId: args.project_id, target: `${user.userId}:${(args.roles as string[]).join(",")}` },
      };
    },
  },
  {
    name: "revoke_roles",
    title: "Take roles from a user",
    description: "Removes one or more roles from a user on one of your projects. If no roles are left, the user's access entry is removed.",
    inputSchema: {
      type: "object",
      properties: { project_id: ID, user: USER_REF, roles: { type: "array", minItems: 1, maxItems: 50, items: ROLE_KEY } },
      required: ["project_id", "user", "roles"],
      additionalProperties: false,
    },
    write: true,
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false },
    async run(ctx, args) {
      await ownedProject(ctx, args.project_id);
      const user = await resolveUser(ctx, args.user);
      const existing = await findAuthorization(ctx, args.project_id, user.userId);
      if (!existing) {
        return { text: `${user.label} has no roles on this project.`, data: { user_id: user.userId, roles: [] } };
      }
      const cur: string[] = (existing.roles ?? []).map((r: any) => r.key);
      const left = cur.filter((k) => !(args.roles as string[]).includes(k));
      if (left.length === cur.length) {
        return { text: `${user.label} didn't have those roles. Current roles: ${cur.join(", ") || "none"}.`, data: { user_id: user.userId, roles: cur } };
      }
      if (left.length === 0) {
        await ctx.api.call(SVC.authz, "DeleteAuthorization", { id: existing.id }).catch(translate);
      } else {
        await ctx.api.call(SVC.authz, "UpdateAuthorization", { id: existing.id, roleKeys: left }).catch(translate);
      }
      return {
        text: left.length ? `${user.label} now has: ${left.join(", ")}.` : `${user.label} no longer has any role on this project.`,
        data: { user_id: user.userId, user: user.label, roles: left },
        audit: { projectId: args.project_id, target: `${user.userId}:-${(args.roles as string[]).join(",")}` },
      };
    },
  },
  {
    name: "list_role_assignments",
    title: "Who has which role",
    description: "Lists the users who have roles on one of your projects.",
    inputSchema: { type: "object", properties: { project_id: ID }, required: ["project_id"], additionalProperties: false },
    write: false,
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    async run(ctx, args) {
      await ownedProject(ctx, args.project_id);
      const r = await ctx.api
        .call<{ authorizations?: any[] }>(SVC.authz, "ListAuthorizations", {
          pagination: { limit: 500 },
          filters: [{ projectId: { id: args.project_id } }],
        })
        .catch(translate);
      const rows = (r.authorizations ?? [])
        .filter((a) => a?.project?.id === args.project_id)
        .map((a) => ({
          user_id: a.user?.id ?? "",
          login_name: a.user?.preferredLoginName ?? "",
          display_name: a.user?.displayName ?? "",
          roles: (a.roles ?? []).map((x: any) => x.key),
          state: a.state,
        }));
      return {
        text: rows.length ? rows.map((x) => `- ${x.login_name || x.user_id}: ${x.roles.join(", ")}`).join("\n") : "Nobody has a role on this project yet.",
        data: { assignments: rows },
      };
    },
  },
  {
    name: "add_project_owner",
    title: "Add a co-owner",
    description: "Makes a colleague a co-owner of one of your projects, so they can manage it here and in the console.",
    inputSchema: { type: "object", properties: { project_id: ID, user: USER_REF }, required: ["project_id", "user"], additionalProperties: false },
    write: true,
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    async run(ctx, args) {
      await ownedProject(ctx, args.project_id);
      const user = await resolveUser(ctx, args.user);
      if (ctx.cfg.allowedOrgIds.length && user.orgId !== undefined && !ctx.cfg.allowedOrgIds.includes(user.orgId)) {
        throw new ToolError("denied", `${user.label} is not in an organisation that may own projects here`);
      }
      if (await isOwner(ctx, args.project_id, user.userId).catch(translate)) {
        return { text: `${user.label} is already an owner.`, data: { user_id: user.userId } };
      }
      await ctx.api
        .call(SVC.admins, "CreateAdministrator", { userId: user.userId, resource: { projectId: args.project_id }, roles: [OWNER_ROLE] })
        .catch(translate);
      return {
        text: `${user.label} is now a co-owner of the project.`,
        data: { user_id: user.userId, user: user.label },
        audit: { projectId: args.project_id, target: user.userId },
      };
    },
  },
  {
    name: "get_connect_guide",
    title: "How to connect my app",
    description:
      "Returns the settings, steps and code to connect one of your apps to Rightful ID for sign-in and roles. Frameworks: nextjs, express, react-spa, python, go, api (backend token checks), generic.",
    inputSchema: {
      type: "object",
      properties: { project_id: ID, app_id: ID, framework: { type: "string", enum: [...FRAMEWORKS] } },
      required: ["project_id", "app_id"],
      additionalProperties: false,
    },
    write: false,
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    async run(ctx, args) {
      const p = await ownedProject(ctx, args.project_id);
      const app = appSummary(await ownedApp(ctx, args.project_id, args.app_id));
      if (app.type === "saml" || app.type === "unknown") throw new ArgError("guides exist for OIDC and API apps only");
      const guide = buildGuide({
        issuer: ctx.cfg.issuer,
        projectId: args.project_id,
        projectName: p.name,
        appName: app.name,
        appType: app.type,
        clientId: app.client_id,
        redirectUris: app.redirect_uris,
        postLogoutRedirectUris: app.post_logout_redirect_uris,
        framework: args.framework ?? defaultFramework(app.type),
      });
      return { text: guide, data: { project_id: args.project_id, app_id: args.app_id, framework: args.framework ?? defaultFramework(app.type) } };
    },
  },
];

export const TOOL_INDEX: Map<string, Tool> = new Map(TOOLS.map((t) => [t.name, t]));

// Every tool takes on_behalf_of (operators must pass it; see mcp.ts).
for (const t of TOOLS) (t.inputSchema as any).properties.on_behalf_of = ON_BEHALF_OF;
