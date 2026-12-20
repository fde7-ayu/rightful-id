import { Pool } from "pg";
import { config } from "./config";

/**
 * Read-only pool against the Zitadel projection database (Railway private
 * network). Used for the "Roles & Access" page: organization memberships,
 * project memberships, and role keys are projected into these tables and
 * there is no user-facing API for them yet, so we read them directly.
 *
 * DATABASE_URL must point at postgres.railway.internal (same Railway project).
 */

let pool: Pool | null = null;

function getPool(): Pool {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error("Missing required environment variable: DATABASE_URL");
    }
    pool = new Pool({
      connectionString,
      max: 3,
      idleTimeoutMillis: 10_000,
      connectionTimeoutMillis: 5_000,
    });
  }
  return pool;
}

export interface RoleAssignment {
  /** role key, e.g. IAM_OWNER or a project role key */
  roleKey: string;
  /** human-readable display name when available */
  displayName?: string;
}

export interface OrgMembership {
  orgId: string;
  orgName: string;
  orgDomain?: string;
  roles: RoleAssignment[];
}

export interface ProjectMembership {
  projectId: string;
  projectName: string;
  orgId?: string;
  roles: RoleAssignment[];
}

export interface UserAccess {
  iamRoles: RoleAssignment[];
  orgMemberships: OrgMembership[];
  projectMemberships: ProjectMembership[];
}

/** IAM (instance-level) membership roles for a user, e.g. IAM_OWNER. */
async function iamRoles(userId: string): Promise<RoleAssignment[]> {
  const res = await getPool().query(
    `SELECT roles FROM projections.instance_members4 WHERE user_id = $1 LIMIT 5`,
    [userId],
  );
  const roles: RoleAssignment[] = [];
  for (const row of res.rows) {
    for (const roleKey of row.roles ?? []) {
      roles.push({ roleKey });
    }
  }
  return roles;
}

/** Organization memberships with org name/domain and role keys. */
async function orgMemberships(userId: string): Promise<OrgMembership[]> {
  const res = await getPool().query(
    `SELECT m.org_id, m.roles, o.name AS org_name, o.primary_domain AS org_domain
       FROM projections.org_members4 m
       LEFT JOIN projections.orgs1 o ON o.id = m.org_id
      WHERE m.user_id = $1
      ORDER BY o.name NULLS LAST`,
    [userId],
  );
  return res.rows.map((row) => ({
    orgId: row.org_id,
    orgName: row.org_name ?? row.org_id,
    orgDomain: row.org_domain ?? undefined,
    roles: (row.roles ?? []).map((roleKey: string) => ({ roleKey })),
  }));
}

/** Project memberships with project name, owning org, and role display names. */
async function projectMemberships(userId: string): Promise<ProjectMembership[]> {
  const res = await getPool().query(
    `SELECT m.project_id, m.roles, p.name AS project_name, p.resource_owner AS org_id,
            (SELECT json_agg(json_build_object('role_key', r.role_key, 'display_name', r.display_name))
               FROM projections.project_roles4 r
              WHERE r.project_id = m.project_id) AS role_defs
       FROM projections.project_members4 m
       LEFT JOIN projections.projects4 p ON p.id = m.project_id
      WHERE m.user_id = $1
      ORDER BY p.name NULLS LAST`,
    [userId],
  );
  return res.rows.map((row) => {
    const defs: { role_key: string; display_name: string | null }[] = row.role_defs ?? [];
    const defMap = new Map(defs.map((d) => [d.role_key, d.display_name]));
    return {
      projectId: row.project_id,
      projectName: row.project_name ?? row.project_id,
      orgId: row.org_id ?? undefined,
      roles: (row.roles ?? []).map((roleKey: string) => ({
        roleKey,
        displayName: defMap.get(roleKey) ?? undefined,
      })),
    };
  });
}

/** Full access picture for one user: IAM roles + org memberships + project roles. */
export async function getUserAccess(userId: string): Promise<UserAccess> {
  const [iam, orgs, projects] = await Promise.all([
    iamRoles(userId),
    orgMemberships(userId),
    projectMemberships(userId),
  ]);
  return { iamRoles: iam, orgMemberships: orgs, projectMemberships: projects };
}

// ---------------------------------------------------------------------------
// Apps (launchable OIDC applications inside the user's projects)
// ---------------------------------------------------------------------------

export interface AppAccess {
  appId: string;
  appName: string;
  projectId: string;
  projectName: string;
  clientId: string;
  /** Best launch URL (absolute). Opening this in a browser signs the user in
   *  via SSO and lands them in the app — no second login. */
  launchUrl: string;
  /** Other candidate origins derived from the app's redirect URIs, for display. */
  altUrls: string[];
}

interface OidcAppRow {
  app_id: string;
  app_name: string;
  project_id: string;
  project_name: string | null;
  client_id: string;
  redirect_uris: string[] | null;
}

/** Optional per-app launch-URL override, e.g. {"Asset Labs": "http://100.80.164.103:5180/"}.
 *  Zitadel does not store an app's home URL, only redirect URIs; when a derived
 *  origin is wrong (e.g. a production domain that is not live yet) this lets us
 *  point the launcher at the right place without touching the identity data. */
function launchOverrides(): Record<string, string> {
  const raw = process.env.APP_LAUNCH_OVERRIDES;
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as Record<string, string>) : {};
  } catch {
    console.error("APP_LAUNCH_OVERRIDES is not valid JSON; ignoring");
    return {};
  }
}

/** Origin (scheme://host[:port]) of a redirect URI, or null if unparseable. */
function originOf(redirectUri: string): string | null {
  try {
    return new URL(redirectUri).origin;
  } catch {
    return null;
  }
}

/** Launchable OIDC apps inside every project the user belongs to. */
export async function getUserApps(userId: string): Promise<AppAccess[]> {
  const res = await getPool().query<OidcAppRow>(
    `SELECT a.id AS app_id, a.name AS app_name,
            p.id AS project_id, p.name AS project_name,
            c.client_id, c.redirect_uris
       FROM projections.project_members4 m
       JOIN projections.projects4 p ON p.id = m.project_id
       JOIN projections.apps7 a ON a.project_id = p.id AND a.state = '1'
       JOIN projections.apps7_oidc_configs c ON c.app_id = a.id
      WHERE m.user_id = $1
      ORDER BY p.name NULLS LAST, a.name NULLS LAST`,
    [userId],
  );

  const overrides = launchOverrides();
  const portalOrigin = (() => {
    try {
      return new URL(config.publicOrigin).origin;
    } catch {
      return null;
    }
  })();
  const issuerOrigin = (() => {
    try {
      return new URL(config.issuer).origin;
    } catch {
      return null;
    }
  })();

  const apps: AppAccess[] = [];
  for (const row of res.rows) {
    // Skip this portal's own client and anything that would just bounce back to
    // the Zitadel issuer (e.g. the Management Console app).
    if (row.client_id === config.clientId) continue;

    // Derive candidate launch origins from the app's registered redirect URIs.
    const origins: string[] = [];
    for (const uri of row.redirect_uris ?? []) {
      const o = originOf(uri);
      if (!o) continue;
      if (portalOrigin && o === portalOrigin) continue;
      if (issuerOrigin && o === issuerOrigin) continue;
      if (!origins.includes(o)) origins.push(o);
    }
    // Prefer https over http so production apps win when both are present.
    origins.sort((a, b) => (b.startsWith("https://") ? 1 : 0) - (a.startsWith("https://") ? 1 : 0));

    const override = overrides[row.app_name] ?? overrides[row.client_id];
    const launchUrl = override ?? (origins[0] ? origins[0] + "/" : "");
    if (!launchUrl) continue; // nothing launchable (no usable origin, no override)

    apps.push({
      appId: row.app_id,
      appName: row.app_name,
      projectId: row.project_id,
      projectName: row.project_name ?? row.project_id,
      clientId: row.client_id,
      launchUrl,
      altUrls: origins.filter((o) => o + "/" !== launchUrl).map((o) => o + "/"),
    });
  }
  return apps;
}

/** Map a Zitadel org id to its display name (falls back to the id). */
export async function orgName(orgId: string): Promise<string> {
  const res = await getPool().query(
    `SELECT name FROM projections.orgs1 WHERE id = $1 LIMIT 1`,
    [orgId],
  );
  return res.rows[0]?.name ?? orgId;
}

// ---------------------------------------------------------------------------
// Login support (email lookup + second-factor detection)
// ---------------------------------------------------------------------------

/**
 * Resolve a human user's id from their (verified or not) email address.
 * Returns null when no human user carries that email.
 */
export async function findUserIdByEmail(email: string): Promise<string | null> {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return null;
  const res = await getPool().query(
    `SELECT user_id FROM projections.users14_humans WHERE lower(email) = $1 LIMIT 1`,
    [normalized],
  );
  return res.rows[0]?.user_id ?? null;
}

/**
 * Whether a user is protected by a second authentication factor (TOTP, OTP via
 * SMS/email, passkey/U2F). Used to decide whether a password-only sign-in is
 * acceptable: users with a second factor are always sent to the hosted login
 * so their MFA challenge is enforced there. Fails closed — any uncertainty is
 * reported as "has a second factor".
 */
export async function userHasSecondFactor(userId: string): Promise<boolean> {
  // method_type values (domain.UserAuthMethodType):
  //   1 = password, 2 = passkey/U2F, 4 = TOTP, 5 = U2F, 6 = OTP SMS, 7 = OTP email
  // Any of 2/4/5/6/7 present means the user must complete a second factor.
  const res = await getPool().query(
    `SELECT 1 FROM projections.user_auth_methods5
      WHERE user_id = $1 AND method_type IN (2, 4, 5, 6, 7)
      LIMIT 1`,
    [userId],
  );
  return (res.rowCount ?? 0) > 0;
}

