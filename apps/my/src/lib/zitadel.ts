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

export interface ZitadelUserPhone {
  phone?: string;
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
    phone?: ZitadelUserPhone;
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
  /** Gender enum value, e.g. "GENDER_FEMALE". Omit to leave unchanged. */
  gender?: string;
}

export function updateHumanProfile(userId: string, input: UpdateProfileInput): Promise<unknown> {
  return core("PUT", `/v2/users/human/${userId}`, {
    profile: {
      givenName: input.givenName,
      familyName: input.familyName,
      ...(input.nickName ? { nickName: input.nickName } : {}),
      ...(input.preferredLanguage ? { preferredLanguage: input.preferredLanguage } : {}),
      ...(input.gender ? { gender: input.gender } : {}),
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

// ---------------------------------------------------------------------------
// Email (change + verify + resend)
// ---------------------------------------------------------------------------

export function setEmail(userId: string, email: string): Promise<unknown> {
  return core("POST", `/v2/users/${userId}/email`, { email });
}

export function verifyEmail(userId: string, code: string): Promise<unknown> {
  return core("POST", `/v2/users/${userId}/email/verify`, { code });
}

export function resendEmailCode(userId: string): Promise<unknown> {
  return core("POST", `/v2/users/${userId}/email/resend`, {});
}

// ---------------------------------------------------------------------------
// Phone (add + verify + resend + remove)
// ---------------------------------------------------------------------------

export function setPhone(userId: string, phone: string): Promise<unknown> {
  return core("POST", `/v2/users/${userId}/phone`, { phone });
}

export function verifyPhone(userId: string, code: string): Promise<unknown> {
  return core("POST", `/v2/users/${userId}/phone/verify`, { code });
}

export function resendPhoneCode(userId: string): Promise<unknown> {
  return core("POST", `/v2/users/${userId}/phone/resend`, {});
}

export function removePhone(userId: string): Promise<unknown> {
  return core("DELETE", `/v2/users/${userId}/phone`);
}

// ---------------------------------------------------------------------------
// MFA — TOTP
// ---------------------------------------------------------------------------

export interface TotpSecret {
  secret?: string;
  uri?: string;
}

export function registerTotp(userId: string): Promise<TotpSecret> {
  return core("POST", `/v2/users/${userId}/totp`, {});
}

export function verifyTotp(userId: string, code: string): Promise<unknown> {
  return core("POST", `/v2/users/${userId}/totp/verify`, { code });
}

export function removeTotp(userId: string): Promise<unknown> {
  return core("DELETE", `/v2/users/${userId}/totp`);
}

// ---------------------------------------------------------------------------
// MFA — OTP (email / SMS)
// ---------------------------------------------------------------------------

export function addOtpEmail(userId: string): Promise<unknown> {
  return core("POST", `/v2/users/${userId}/otp_email`, {});
}

export function removeOtpEmail(userId: string): Promise<unknown> {
  return core("DELETE", `/v2/users/${userId}/otp_email`);
}

export function addOtpSms(userId: string): Promise<unknown> {
  return core("POST", `/v2/users/${userId}/otp_sms`, {});
}

export function removeOtpSms(userId: string): Promise<unknown> {
  return core("DELETE", `/v2/users/${userId}/otp_sms`);
}

// ---------------------------------------------------------------------------
// MFA — recovery codes
// ---------------------------------------------------------------------------

export interface RecoveryCodes {
  recoveryCodes?: string[];
}

export function generateRecoveryCodes(userId: string): Promise<RecoveryCodes> {
  return core("POST", `/v2/users/${userId}/recovery_codes`, {});
}

export function removeRecoveryCodes(userId: string): Promise<unknown> {
  return core("DELETE", `/v2/users/${userId}/recovery_codes`);
}

// ---------------------------------------------------------------------------
// MFA — passkeys / U2F (list + remove; registration happens via link)
// ---------------------------------------------------------------------------

export interface PasskeyInfo {
  id?: string;
  name?: string;
  createdAt?: string;
  publicKey?: string;
}

export async function listPasskeys(userId: string): Promise<PasskeyInfo[]> {
  const res = await core<{ result?: PasskeyInfo[] }>("POST", `/v2/users/${userId}/passkeys/_search`, { limit: 50 });
  return res.result ?? [];
}

export function removePasskey(userId: string, passkeyId: string): Promise<unknown> {
  return core("DELETE", `/v2/users/${userId}/passkeys/${passkeyId}`);
}

// ---------------------------------------------------------------------------
// Passwordless (management v1 — list / generate link / send / remove)
// ---------------------------------------------------------------------------

export interface PasswordlessEntry {
  id?: string;
  displayName?: string;
  createdAt?: string;
  lastSeen?: string;
}

export async function listPasswordless(userId: string): Promise<PasswordlessEntry[]> {
  const res = await core<{ result?: PasswordlessEntry[] }>(
    "POST",
    `/management/v1/users/${userId}/passwordless/_search`,
    { limit: 50 },
  );
  return res.result ?? [];
}

export interface PasswordlessLink {
  link?: string;
  expiration?: string;
}

export function addPasswordlessRegistration(userId: string): Promise<PasswordlessLink> {
  return core("POST", `/management/v1/users/${userId}/passwordless/_link`, { user_id: userId });
}

export function sendPasswordlessRegistration(userId: string): Promise<unknown> {
  return core("POST", `/management/v1/users/${userId}/passwordless/_send_link`, { user_id: userId });
}

export function removePasswordless(userId: string, tokenId: string): Promise<unknown> {
  return core("DELETE", `/management/v1/users/${userId}/passwordless/${tokenId}`);
}

// ---------------------------------------------------------------------------
// External identity providers (linked IdPs)
// ---------------------------------------------------------------------------

export interface IdpLink {
  idpId?: string;
  idpName?: string;
  displayName?: string;
  idpDisplayName?: string;
  linkedUserId?: string;
  externalId?: string;
  /** Zitadel returns the linked (IdP-side) user id as `userId`. */
  userId?: string;
  /** Account name on the IdP side (e.g. the Google email). */
  userName?: string;
  /** Enriched server-side from the login IdP catalog (GET /api/me/idps). */
  idpType?: string;
  /** Brand key derived from the IdP type, e.g. "google". */
  idpBrand?: string;
  /** Friendly provider name resolved from the catalog. */
  idpResolvedName?: string;
}

export async function listIdpLinks(userId: string): Promise<IdpLink[]> {
  const res = await core<{ result?: IdpLink[] }>("POST", `/v2/users/${userId}/links/_search`, { limit: 50 });
  return res.result ?? [];
}

/** One entry of the org's active login IdPs (GET /v2/settings/login/idps). */
export interface LoginIdp {
  id?: string;
  name?: string;
  /** e.g. IDENTITY_PROVIDER_TYPE_GOOGLE — the reliable brand signal. */
  type?: string;
}

/** The identity providers offered on the login page (instance + org). */
export async function listLoginIdps(): Promise<LoginIdp[]> {
  const res = await core<{ identityProviders?: LoginIdp[] }>("GET", "/v2/settings/login/idps");
  return res.identityProviders ?? [];
}

export function removeIdpLink(userId: string, idpId: string, linkedUserId: string): Promise<unknown> {
  return core("DELETE", `/v2/users/${userId}/links/${idpId}/${linkedUserId}`);
}

// ---------------------------------------------------------------------------
// Activity — user changes (account history)
// ---------------------------------------------------------------------------

export interface UserChange {
  changeDate?: string;
  sequence?: string;
  eventType?: { key?: string; localizedMessage?: string };
  editorId?: string;
  editorDisplayName?: string;
  editorPreferredLoginName?: string;
}

export async function listUserChanges(userId: string, limit = 25): Promise<UserChange[]> {
  const res = await core<{ result?: UserChange[] }>(
    "POST",
    `/management/v1/users/${userId}/changes/_search`,
    { user_id: userId, limit },
  );
  return res.result ?? [];
}

// ---------------------------------------------------------------------------
// Active sessions
// ---------------------------------------------------------------------------

export interface UserSession {
  id: string;
  creationDate?: string;
  changeDate?: string;
  expirationDate?: string;
  /** Zitadel returns this in camelCase (`userAgent`) — not snake_case. */
  userAgent?: {
    description?: string;
    ip?: string;
    /** Raw User-Agent header as captured at login, e.g.
     *  { "user-agent": { values: ["Mozilla/5.0 (X11; ...) ..."] } } */
    header?: Record<string, { values?: string[] }>;
  };
  factors?: {
    user?: { loginName?: string; displayName?: string };
    password?: { verifiedAt?: string };
  };
}

/**
 * Build a clean device label ("Chrome on Linux", "Safari on iPhone") from a
 * session's user-agent data. Zitadel's `description` is a comma-joined dump
 * ("Chrome Headless, 159.0.0.0, , , Blink, ...") so we prefer the raw header
 * and fall back to tidying the description. Returns "" when nothing usable.
 */
export function describeUserAgent(ua?: UserSession["userAgent"]): string {
  const raw = ua?.header?.["user-agent"]?.values?.join(" ");
  if (raw) {
    const browser =
      /Edg\//.test(raw) ? "Edge"
      : /OPR\//.test(raw) ? "Opera"
      : /Firefox\//.test(raw) ? "Firefox"
      : /HeadlessChrome/.test(raw) ? "Chrome Headless"
      : /Chrome\//.test(raw) ? "Chrome"
      : /Version\/[\d.]+.*Safari\//.test(raw) ? "Safari"
      : undefined;
    const os =
      // iPhone/iPad UAs contain "like Mac OS X", so check iOS BEFORE macOS.
      /iPhone|iPad|iPod/.test(raw) ? "iOS"
      : /Android/.test(raw) ? "Android"
      : /Windows/.test(raw) ? "Windows"
      : /Mac OS X|Macintosh/.test(raw) ? "macOS"
      : /CrOS/.test(raw) ? "ChromeOS"
      : /Linux|X11/.test(raw) ? "Linux"
      : undefined;
    if (browser && os) return `${browser} on ${os}`;
    if (browser) return browser;
    if (os) return os;
  }
  // Fallback: tidy Zitadel's comma-joined description (drop empty/version-only parts).
  const parts = (ua?.description ?? "")
    .split(",")
    .map((p) => p.trim())
    .filter((p) => p && !/^[\d.]+$/.test(p) && p.length > 2);
  return parts.slice(0, 2).join(" · ");
}

export async function listUserSessions(userId: string, limit = 25): Promise<UserSession[]> {
  const res = await core<{ sessions?: UserSession[] }>("POST", "/v2/sessions/search", {
    queries: [{ user_id_query: { id: userId } }],
    query: { limit },
  });
  return res.sessions ?? [];
}

export function deleteSession(sessionId: string): Promise<unknown> {
  return core("DELETE", `/v2/sessions/${sessionId}`);
}

// ---------------------------------------------------------------------------
// Account lifecycle — delete / deactivate
// ---------------------------------------------------------------------------

export function deleteUser(userId: string): Promise<unknown> {
  return core("DELETE", `/v2/users/${userId}`);
}

export function deactivateUser(userId: string): Promise<unknown> {
  return core("POST", `/v2/users/${userId}/deactivate`, {});
}