/**
 * Server-side ZITADEL client that acts AS THE SIGNED-IN USER.
 *
 * Every call here sends the user's own OIDC access token (requested with the
 * ZITADEL audience scope). ZITADEL itself then decides what the caller may do:
 * the v2 user service only lets a caller without admin permissions act on
 * their own user id (see internal/command/permission_checks.go,
 * checkPermissionOnUser with allowSelfManagement), and the auth API
 * (/auth/v1/users/me/...) takes the user id from the token alone. So even if a
 * wrong user id ever reached one of these functions, ZITADEL would refuse it.
 *
 * The few things a normal user may not do on themselves live in
 * zitadel-admin.ts, which uses the service-user token (ZITADEL_PAT).
 */
import { config } from "./config";
import type { SessionUser } from "./session";
import type {
  IdpLink,
  OrgMembership,
  PasskeyInfo,
  PasswordlessEntry,
  PasswordlessLink,
  ProjectMembership,
  RecoveryCodes,
  RoleAssignment,
  TotpSecret,
  UpdateProfileInput,
  UserAccess,
  UserChange,
  UserSession,
  ZitadelUser,
} from "./zitadel-types";

export * from "./zitadel-types";

/** Error from the ZITADEL API. `message` is for server logs only. */
export class ZitadelError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly body: string,
  ) {
    super(message);
  }
}

/**
 * Encode one path segment. ZITADEL ids are short opaque strings; anything with
 * a slash, a dot segment or control characters is refused so a value can never
 * change which endpoint is called.
 */
export function seg(value: string): string {
  if (typeof value !== "string" || !value || value.length > 256 || value === "." || value === "..") {
    throw new ZitadelError("invalid path segment", 400, "");
  }
  if (/[\u0000-\u001f/\\?#%]/.test(value)) throw new ZitadelError("invalid path segment", 400, "");
  return encodeURIComponent(value);
}

export async function zitadelFetch<T>(token: string, method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${config.coreUrl}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
      "x-zitadel-instance-host": config.instanceHost,
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    cache: "no-store",
    redirect: "error",
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new ZitadelError(`ZITADEL ${method} ${path.split("?")[0]} failed (${res.status})`, res.status, text.slice(0, 500));
  }
  if (res.status === 204) return undefined as T;
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

/** Call ZITADEL with the signed-in user's own access token. */
function as<T>(user: SessionUser, method: string, path: string, body?: unknown): Promise<T> {
  return zitadelFetch<T>(user.accessToken, method, path, body);
}

/** The signed-in user's id, as a safe path segment. */
function me(user: SessionUser): string {
  return seg(user.sub);
}

// ---------------------------------------------------------------------------
// User profile
// ---------------------------------------------------------------------------

export function getUser(user: SessionUser): Promise<{ user: ZitadelUser }> {
  return as(user, "GET", `/v2/users/${me(user)}`);
}

export function updateHumanProfile(user: SessionUser, input: UpdateProfileInput): Promise<unknown> {
  return as(user, "PUT", `/v2/users/human/${me(user)}`, {
    profile: {
      givenName: input.givenName,
      familyName: input.familyName,
      ...(input.nickName ? { nickName: input.nickName } : {}),
      ...(input.preferredLanguage ? { preferredLanguage: input.preferredLanguage } : {}),
      ...(input.gender ? { gender: input.gender } : {}),
    },
  });
}

/** Change the password; ZITADEL verifies the current password itself. */
export function setPassword(user: SessionUser, currentPassword: string, newPassword: string): Promise<unknown> {
  return as(user, "POST", `/v2/users/${me(user)}/password`, {
    newPassword: { password: newPassword },
    currentPassword,
  });
}

/** The user's own metadata (auth API: the user id comes from the token). */
export async function getMetadata(user: SessionUser): Promise<Record<string, string>> {
  const res = await as<{ result?: { key: string; value?: string }[] }>(
    user,
    "POST",
    "/auth/v1/users/me/metadata/_search",
    { query: { limit: 100 } },
  );
  const out: Record<string, string> = {};
  for (const entry of res?.result ?? []) {
    if (entry.key && entry.value) out[entry.key] = entry.value;
  }
  return out;
}

// ---------------------------------------------------------------------------
// Email (change + verify + resend)
// ---------------------------------------------------------------------------

export function setEmail(user: SessionUser, email: string): Promise<unknown> {
  return as(user, "POST", `/v2/users/${me(user)}/email`, { email });
}

export function verifyEmail(user: SessionUser, code: string): Promise<unknown> {
  return as(user, "POST", `/v2/users/${me(user)}/email/verify`, { verificationCode: code });
}

export function resendEmailCode(user: SessionUser): Promise<unknown> {
  return as(user, "POST", `/v2/users/${me(user)}/email/resend`, {});
}

// ---------------------------------------------------------------------------
// Phone (add + verify + resend + remove)
// ---------------------------------------------------------------------------

export function setPhone(user: SessionUser, phone: string): Promise<unknown> {
  return as(user, "POST", `/v2/users/${me(user)}/phone`, { phone });
}

export function verifyPhone(user: SessionUser, code: string): Promise<unknown> {
  return as(user, "POST", `/v2/users/${me(user)}/phone/verify`, { verificationCode: code });
}

export function resendPhoneCode(user: SessionUser): Promise<unknown> {
  return as(user, "POST", `/v2/users/${me(user)}/phone/resend`, {});
}

export function removePhone(user: SessionUser): Promise<unknown> {
  return as(user, "DELETE", `/v2/users/${me(user)}/phone`);
}

// ---------------------------------------------------------------------------
// MFA — TOTP, OTP (email / SMS), recovery codes
// ---------------------------------------------------------------------------

export function registerTotp(user: SessionUser): Promise<TotpSecret> {
  return as(user, "POST", `/v2/users/${me(user)}/totp`, {});
}

export function verifyTotp(user: SessionUser, code: string): Promise<unknown> {
  return as(user, "POST", `/v2/users/${me(user)}/totp/verify`, { code });
}

export function removeTotp(user: SessionUser): Promise<unknown> {
  return as(user, "DELETE", `/v2/users/${me(user)}/totp`);
}

export function addOtpEmail(user: SessionUser): Promise<unknown> {
  return as(user, "POST", `/v2/users/${me(user)}/otp_email`, {});
}

export function removeOtpEmail(user: SessionUser): Promise<unknown> {
  return as(user, "DELETE", `/v2/users/${me(user)}/otp_email`);
}

export function addOtpSms(user: SessionUser): Promise<unknown> {
  return as(user, "POST", `/v2/users/${me(user)}/otp_sms`, {});
}

export function removeOtpSms(user: SessionUser): Promise<unknown> {
  return as(user, "DELETE", `/v2/users/${me(user)}/otp_sms`);
}

export function generateRecoveryCodes(user: SessionUser): Promise<RecoveryCodes> {
  return as(user, "POST", `/v2/users/${me(user)}/recovery_codes`, {});
}

export function removeRecoveryCodes(user: SessionUser): Promise<unknown> {
  return as(user, "DELETE", `/v2/users/${me(user)}/recovery_codes`);
}

// ---------------------------------------------------------------------------
// Passkeys (v2 list + remove)
// ---------------------------------------------------------------------------

export async function listPasskeys(user: SessionUser): Promise<PasskeyInfo[]> {
  const res = await as<{ result?: PasskeyInfo[] }>(user, "POST", `/v2/users/${me(user)}/passkeys/_search`, {});
  return res?.result ?? [];
}

export function removePasskey(user: SessionUser, passkeyId: string): Promise<unknown> {
  return as(user, "DELETE", `/v2/users/${me(user)}/passkeys/${seg(passkeyId)}`);
}

// ---------------------------------------------------------------------------
// Passwordless registration links (auth API, "me" endpoints)
// ---------------------------------------------------------------------------

export async function listPasswordless(user: SessionUser): Promise<PasswordlessEntry[]> {
  const res = await as<{ result?: { id?: string; name?: string; state?: string }[] }>(
    user,
    "POST",
    "/auth/v1/users/me/passwordless/_search",
    {},
  );
  return (res?.result ?? []).map((t) => ({ id: t.id, displayName: t.name }));
}

export function addPasswordlessRegistration(user: SessionUser): Promise<PasswordlessLink> {
  return as(user, "POST", "/auth/v1/users/me/passwordless/_link", {});
}

export function sendPasswordlessRegistration(user: SessionUser): Promise<unknown> {
  return as(user, "POST", "/auth/v1/users/me/passwordless/_send_link", {});
}

export function removePasswordless(user: SessionUser, tokenId: string): Promise<unknown> {
  return as(user, "DELETE", `/auth/v1/users/me/passwordless/${seg(tokenId)}`);
}

// ---------------------------------------------------------------------------
// External identity providers (linked IdPs)
// ---------------------------------------------------------------------------

export async function listIdpLinks(user: SessionUser): Promise<IdpLink[]> {
  const res = await as<{ result?: IdpLink[] }>(user, "POST", `/v2/users/${me(user)}/links/_search`, {});
  return res?.result ?? [];
}

export function removeIdpLink(user: SessionUser, idpId: string, linkedUserId: string): Promise<unknown> {
  return as(user, "DELETE", `/v2/users/${me(user)}/links/${seg(idpId)}/${seg(linkedUserId)}`);
}

// ---------------------------------------------------------------------------
// Activity — the user's own change history (auth API)
// ---------------------------------------------------------------------------

export async function listUserChanges(user: SessionUser, limit = 25): Promise<UserChange[]> {
  const res = await as<{ result?: UserChange[] }>(user, "POST", "/auth/v1/users/me/changes/_search", {
    query: { limit, asc: false },
  });
  return res?.result ?? [];
}

// ---------------------------------------------------------------------------
// Sessions (v2 session service; a user sees and ends only their own)
// ---------------------------------------------------------------------------

export async function listUserSessions(user: SessionUser, limit = 25): Promise<UserSession[]> {
  const res = await as<{ sessions?: UserSession[] }>(user, "POST", "/v2/sessions/search", {
    queries: [{ userIdQuery: { id: user.sub } }],
    query: { limit },
  });
  return res?.sessions ?? [];
}

/** End one session. ZITADEL allows this without extra permissions only when
 *  the session belongs to the caller (checkSessionTerminationPermission). */
export function deleteSession(user: SessionUser, sessionId: string): Promise<unknown> {
  return as(user, "DELETE", `/v2/sessions/${seg(sessionId)}`, {});
}

// ---------------------------------------------------------------------------
// Access — memberships and role assignments (auth API, "me" endpoints)
// ---------------------------------------------------------------------------

interface MembershipPb {
  roles?: string[];
  displayName?: string;
  iam?: boolean;
  orgId?: string;
  projectId?: string;
  projectGrantId?: string;
  details?: { resourceOwner?: string };
}

interface UserGrantPb {
  orgId?: string;
  orgName?: string;
  orgDomain?: string;
  projectId?: string;
  projectName?: string;
  roleKeys?: string[];
  roles?: string[];
  state?: string;
}

const toRoles = (keys?: string[]): RoleAssignment[] => (keys ?? []).map((roleKey) => ({ roleKey }));

/**
 * Everything the user can access: instance and organization administrator
 * roles, project administrator roles and project role assignments.
 * Read through the user's own token, so it never needs database access.
 */
export async function getUserAccess(user: SessionUser): Promise<UserAccess> {
  const [memberships, grants] = await Promise.all([
    as<{ result?: MembershipPb[] }>(user, "POST", "/auth/v1/memberships/me/_search", { query: { limit: 200 } }),
    as<{ result?: UserGrantPb[] }>(user, "POST", "/auth/v1/usergrants/me/_search", { query: { limit: 200 } }),
  ]);

  const iamRoles: RoleAssignment[] = [];
  const orgs = new Map<string, OrgMembership>();
  const projects = new Map<string, ProjectMembership>();
  const project = (id: string, name?: string): ProjectMembership => {
    let p = projects.get(id);
    if (!p) {
      p = { projectId: id, projectName: name || id, roles: [], adminRoles: [] };
      projects.set(id, p);
    } else if (name && p.projectName === id) {
      p.projectName = name;
    }
    return p;
  };

  for (const m of memberships?.result ?? []) {
    if (m.iam) {
      iamRoles.push(...toRoles(m.roles));
    } else if (m.orgId) {
      const existing = orgs.get(m.orgId);
      if (existing) existing.roles.push(...toRoles(m.roles));
      else orgs.set(m.orgId, { orgId: m.orgId, orgName: m.displayName || m.orgId, roles: toRoles(m.roles) });
    } else if (m.projectId) {
      project(m.projectId, m.displayName).adminRoles.push(...toRoles(m.roles));
    } else if (m.projectGrantId) {
      project(`grant:${m.projectGrantId}`, m.displayName).adminRoles.push(...toRoles(m.roles));
    }
  }

  for (const g of grants?.result ?? []) {
    if (!g.projectId) continue;
    if (g.state && g.state !== "USER_GRANT_STATE_ACTIVE") continue;
    const p = project(g.projectId, g.projectName);
    p.orgName = p.orgName ?? g.orgName;
    const keys = g.roleKeys?.length ? g.roleKeys : g.roles;
    for (const r of toRoles(keys)) {
      if (!p.roles.some((x) => x.roleKey === r.roleKey)) p.roles.push(r);
    }
  }

  const byName = <T>(key: (v: T) => string) => (a: T, b: T) => key(a).localeCompare(key(b));
  return {
    iamRoles,
    orgMemberships: [...orgs.values()].sort(byName((o) => o.orgName)),
    projectMemberships: [...projects.values()].sort(byName((p) => p.projectName)),
  };
}
