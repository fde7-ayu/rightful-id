/**
 * Types shared by the server and the browser for the ZITADEL data this portal
 * shows, plus small pure helpers. Must not import anything server-only: client
 * components import from here.
 */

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

export interface UpdateProfileInput {
  givenName: string;
  familyName: string;
  nickName?: string;
  preferredLanguage?: string;
  /** Gender enum value, e.g. "GENDER_FEMALE". Omit to leave unchanged. */
  gender?: string;
}

export interface TotpSecret {
  secret?: string;
  uri?: string;
}

export interface RecoveryCodes {
  recoveryCodes?: string[];
}

export interface PasskeyInfo {
  id?: string;
  name?: string;
  createdAt?: string;
  publicKey?: string;
}

export interface PasswordlessEntry {
  id?: string;
  displayName?: string;
  createdAt?: string;
  lastSeen?: string;
}

export interface PasswordlessLink {
  link?: string;
  expiration?: string;
}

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

export interface LoginIdp {
  id?: string;
  name?: string;
  /** e.g. IDENTITY_PROVIDER_TYPE_GOOGLE — the reliable brand signal. */
  type?: string;
}

export interface UserChange {
  changeDate?: string;
  sequence?: string;
  eventType?: { key?: string; localizedMessage?: string };
  editorId?: string;
  editorDisplayName?: string;
  editorPreferredLoginName?: string;
}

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

// ---------------------------------------------------------------------------
// Access (memberships, role assignments, launchable apps)
// ---------------------------------------------------------------------------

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
  /** Organization that granted the access, when known. */
  orgName?: string;
  /** Project roles assigned to the user (user grants / authorizations). */
  roles: RoleAssignment[];
  /** Administrative roles on the project itself (e.g. PROJECT_OWNER). */
  adminRoles: RoleAssignment[];
}

export interface UserAccess {
  iamRoles: RoleAssignment[];
  orgMemberships: OrgMembership[];
  projectMemberships: ProjectMembership[];
}

export interface AppAccess {
  appId: string;
  appName: string;
  projectId: string;
  projectName: string;
  clientId: string;
  /** Launch URL (absolute http/https). Opening it signs the user in via SSO. */
  launchUrl: string;
  /** Other candidate origins derived from the app's redirect URIs, for display. */
  altUrls: string[];
}
