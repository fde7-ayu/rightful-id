/**
 * The ONLY place this portal uses the service-user token (ZITADEL_PAT).
 *
 * Everything else acts as the signed-in user (see zitadel.ts). These calls
 * remain on the admin token because ZITADEL does not let a normal user do
 * them on themselves:
 *
 * - setAvatar / removeAvatar: v2 SetUserMetadata checks "user.write" with no
 *   self-management exception (internal/api/grpc/user/v2/metadata.go).
 * - deleteAccount: deleting oneself needs "user.self.delete", which only the
 *   SELF_MANAGEMENT_GLOBAL / ORG_USER_SELF_MANAGER roles carry
 *   (internal/command/permission_checks.go, cmd/defaults.yaml).
 * - listLoginIdps: GET /v2/settings/login/idps needs "policy.read". Read only,
 *   no user id involved.
 * - listProjectApps: listing applications needs "project.app.read". Read only;
 *   the project ids come from the user's own token (getUserAccess), never from
 *   the request.
 *
 * Rules for this file: every function that touches a user takes the verified
 * SessionUser and uses session.sub as the target. No function accepts a user
 * id from a request. Callers must have checked the session (and, for delete,
 * a recent sign-in) first.
 */
import { config } from "./config";
import type { SessionUser } from "./session";
import { seg, zitadelFetch } from "./zitadel";
import type { AppAccess, LoginIdp, UserAccess } from "./zitadel-types";

function pat(): string {
  const value = process.env.ZITADEL_PAT;
  if (!value) throw new Error("Missing required environment variable: ZITADEL_PAT");
  return value;
}

function admin<T>(method: string, path: string, body?: unknown): Promise<T> {
  return zitadelFetch<T>(pat(), method, path, body);
}

// ---------------------------------------------------------------------------
// Avatar (stored as base64 in the user's metadata under the key "avatar")
// ---------------------------------------------------------------------------

export function setAvatar(session: SessionUser, base64Jpeg: string): Promise<unknown> {
  return admin("POST", `/v2/users/${seg(session.sub)}/metadata`, {
    metadata: [{ key: "avatar", value: base64Jpeg }],
  });
}

export function removeAvatar(session: SessionUser): Promise<unknown> {
  return admin("DELETE", `/v2/users/${seg(session.sub)}/metadata?keys=avatar`);
}

// ---------------------------------------------------------------------------
// Account deletion (caller must have checked a recent sign-in)
// ---------------------------------------------------------------------------

export function deleteAccount(session: SessionUser): Promise<unknown> {
  return admin("DELETE", `/v2/users/${seg(session.sub)}`);
}

// ---------------------------------------------------------------------------
// Login IdP catalog (no user data)
// ---------------------------------------------------------------------------

export async function listLoginIdps(): Promise<LoginIdp[]> {
  const res = await admin<{ identityProviders?: LoginIdp[] }>("GET", "/v2/settings/login/idps");
  return res?.identityProviders ?? [];
}

// ---------------------------------------------------------------------------
// Launchable apps in the user's projects
// ---------------------------------------------------------------------------

interface ApplicationPb {
  applicationId?: string;
  name?: string;
  state?: string;
  projectId?: string;
  oidcConfiguration?: { clientId?: string; redirectUris?: string[] };
}

/** Optional per-app launch-URL override, e.g. {"Asset Labs": "https://assets.example.com/"}.
 *  ZITADEL does not store an app's home URL, only redirect URIs; this lets an
 *  operator point the launcher at the right place. Only http(s) URLs are used. */
function launchOverrides(): Record<string, string> {
  const raw = process.env.APP_LAUNCH_OVERRIDES;
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      const url = typeof v === "string" ? httpUrl(v) : null;
      if (url) out[k] = url;
    }
    return out;
  } catch {
    console.error("APP_LAUNCH_OVERRIDES is not valid JSON; ignoring");
    return {};
  }
}

/** The URL normalised, if it is absolute http(s); otherwise null (blocks
 *  javascript:, data: and other schemes from ever becoming a link). */
function httpUrl(raw: string): string | null {
  try {
    const u = new URL(raw);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : null;
  } catch {
    return null;
  }
}

function originOf(raw: string): string | null {
  const u = httpUrl(raw);
  return u ? new URL(u).origin : null;
}

/** Launchable OIDC apps in the projects the user can access. */
export async function listProjectApps(access: UserAccess): Promise<AppAccess[]> {
  const projectNames = new Map<string, string>();
  for (const p of access.projectMemberships) {
    if (!p.projectId.startsWith("grant:")) projectNames.set(p.projectId, p.projectName);
  }
  if (projectNames.size === 0) return [];

  // ZITADEL AND-combines search filters, so ask once per project.
  const ids = [...projectNames.keys()].slice(0, 50);
  const results = await Promise.all(
    ids.map((projectId) =>
      admin<{ applications?: ApplicationPb[] }>("POST", "/zitadel.application.v2.ApplicationService/ListApplications", {
        pagination: { limit: 100 },
        filters: [{ projectIdFilter: { projectId } }],
      }).catch((err) => {
        console.error("apps: list failed for a project:", err instanceof Error ? err.message : err);
        return { applications: [] as ApplicationPb[] };
      }),
    ),
  );
  const applications = results.flatMap((r) => r?.applications ?? []);

  const overrides = launchOverrides();
  const portalOrigin = config.publicOrigin;
  const issuerOrigin = new URL(config.issuer).origin;

  const apps: AppAccess[] = [];
  for (const app of applications) {
    // Keep only apps of the user's projects, whatever the server returned.
    if (!app.projectId || !projectNames.has(app.projectId)) continue;
    if (app.state && app.state !== "APPLICATION_STATE_ACTIVE") continue;
    const oidc = app.oidcConfiguration;
    if (!oidc?.clientId || !app.applicationId) continue;
    // Skip this portal's own client.
    if (oidc.clientId === config.clientId) continue;

    // Candidate launch origins from the app's registered redirect URIs.
    const origins: string[] = [];
    for (const uri of oidc.redirectUris ?? []) {
      const o = originOf(uri);
      if (!o || o === portalOrigin || o === issuerOrigin) continue;
      if (!origins.includes(o)) origins.push(o);
    }
    // Prefer https over http so production apps win when both are present.
    origins.sort((a, b) => (b.startsWith("https://") ? 1 : 0) - (a.startsWith("https://") ? 1 : 0));

    const name = app.name ?? oidc.clientId;
    const launchUrl = overrides[name] ?? overrides[oidc.clientId] ?? (origins[0] ? origins[0] + "/" : "");
    if (!launchUrl) continue;

    apps.push({
      appId: app.applicationId,
      appName: name,
      projectId: app.projectId,
      projectName: projectNames.get(app.projectId) ?? app.projectId,
      clientId: oidc.clientId,
      launchUrl,
      altUrls: origins.filter((o) => o + "/" !== launchUrl).map((o) => o + "/"),
    });
  }
  return apps.sort((a, b) => a.projectName.localeCompare(b.projectName) || a.appName.localeCompare(b.appName));
}
