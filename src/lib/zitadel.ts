/**
 * Server-side Zitadel core API client (PAT-based).
 *
 * The portal never exposes the PAT to the browser: every call goes through
 * the portal's own /api/me/* route handlers, which authenticate the user via
 * the session cookie first and then talk to the Zitadel core with the
 * service-user PAT held server-side.
 */

function coreUrl(): string {
  return (process.env.ZITADEL_CORE_URL ?? "https://id.rightfulstack.com").replace(/\/+$/, "");
}

function pat(): string {
  const value = process.env.ZITADEL_PAT;
  if (!value) throw new Error("Missing required environment variable: ZITADEL_PAT");
  return value;
}

async function core<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${coreUrl()}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${pat()}`,
      "x-zitadel-instance-host": "id.rightfulstack.com",
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    cache: "no-store",
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Zitadel ${method} ${path} failed (${res.status}): ${text.slice(0, 300)}`);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

// ---------------------------------------------------------------------------
// Types (subset of the Zitadel v2 API we actually use)
// ---------------------------------------------------------------------------

export interface ZitadelUserProfile {
  givenName?: string;
  familyName?: string;
  nickName?: string;
  displayName?: string;
  preferredLanguage?: string;
  gender?: string;
}

export interface ZitadelUserEmail {
  email?: string;
  isVerified?: boolean;
}

export interface ZitadelUser {
  userId: string;
  state?: string;
  username?: string;
  details?: { creationDate?: string; changeDate?: string };
  human?: {
    profile?: ZitadelUserProfile;
    email?: ZitadelUserEmail;
    passwordChanged?: string;
  };
}

export interface MetadataEntry {
  key: string;
  /** base64-encoded value */
  value?: string;
}

// ---------------------------------------------------------------------------
// User profile
// ---------------------------------------------------------------------------

export function getUser(userId: string): Promise<{ user: ZitadelUser }> {
  return core("GET", `/v2/users/${userId}`);
}

export interface UpdateProfileInput {
  givenName: string;
  familyName: string;
  nickName?: string;
  preferredLanguage?: string;
}

export function updateHumanProfile(userId: string, input: UpdateProfileInput): Promise<unknown> {
  return core("PUT", `/v2/users/human/${userId}`, {
    profile: {
      givenName: input.givenName,
      familyName: input.familyName,
      ...(input.nickName ? { nickName: input.nickName } : {}),
      ...(input.preferredLanguage ? { preferredLanguage: input.preferredLanguage } : {}),
    },
  });
}

export function setPassword(userId: string, currentPassword: string, newPassword: string): Promise<unknown> {
  return core("POST", `/v2/users/${userId}/password`, {
    new_password: { password: newPassword },
    current_password: currentPassword,
  });
}

// ---------------------------------------------------------------------------
// Metadata (used for the avatar blob)
// ---------------------------------------------------------------------------

export function setMetadata(userId: string, entries: MetadataEntry[]): Promise<{ setDate?: string }> {
  return core("POST", `/v2/users/${userId}/metadata`, { metadata: entries });
}

export async function getMetadata(userId: string): Promise<Record<string, string>> {
  const res = await core<{ metadata?: { key: string; value?: string }[] }>(
    "POST",
    `/v2/users/${userId}/metadata/search`,
    { limit: 100 },
  );
  const out: Record<string, string> = {};
  for (const entry of res.metadata ?? []) {
    if (entry.key && entry.value) out[entry.key] = entry.value;
  }
  return out;
}

// ---------------------------------------------------------------------------
// Organizations
// ---------------------------------------------------------------------------

export interface OrgInfo {
  id: string;
  name: string;
  state?: string;
  primaryDomain?: string;
}

export async function listOrganizations(): Promise<OrgInfo[]> {
  const res = await core<{ organizations?: OrgInfo[] }>("POST", "/v2beta/organizations/search", {});
  return res.organizations ?? [];
}