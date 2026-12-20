import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { config, RECENT_AUTH_SECONDS } from "./config";

/**
 * Session cookie: a JSON payload encrypted and authenticated with AES-256-GCM.
 * The key is derived from SESSION_SECRET with HKDF-SHA256, so the cookie can be
 * neither read (it holds the user's access token) nor changed by the browser.
 *
 * Format: "v1." + base64url(iv[12] | ciphertext | tag[16]). The cookie name is
 * bound in as additional authenticated data, so a sealed value cannot be moved
 * from one cookie to another (for example the OIDC state cookie to the session).
 */

export const SESSION_COOKIE = "rightful_session";
export const STATE_COOKIE = "rightful_oauth_state";

/** Upper bound for the session lifetime, whatever the token says. */
const MAX_SESSION_SECONDS = 12 * 60 * 60;
/** Browsers drop cookies above ~4096 bytes. */
const MAX_COOKIE_BYTES = 3900;

export interface SessionUser {
  sub: string;
  name?: string;
  email?: string;
  accessToken: string;
  idToken?: string;
  expiresAt: number; // unix seconds
  /** When the user last actually authenticated at the IdP (ID token auth_time). */
  authTime?: number; // unix seconds
}

/** Short-lived data of one OIDC round trip (state, nonce, PKCE verifier). */
export interface OauthState {
  state: string;
  nonce: string;
  verifier: string;
  /** Path on this portal to return to after sign-in. */
  returnTo: string;
  /** True when this round trip was a forced re-authentication. */
  reauth: boolean;
}

let cachedKey: { secret: string; key: Buffer } | null = null;

function key(): Buffer {
  const secret = config.sessionSecret; // throws when missing or too short
  if (cachedKey?.secret === secret) return cachedKey.key;
  const derived = Buffer.from(hkdfSync("sha256", secret, "rightful-my", "session-cookie-v1", 32));
  cachedKey = { secret, key: derived };
  return derived;
}

export function seal(value: unknown, purpose: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  cipher.setAAD(Buffer.from(purpose, "utf8"));
  const body = Buffer.concat([cipher.update(JSON.stringify(value), "utf8"), cipher.final()]);
  return `v1.${Buffer.concat([iv, body, cipher.getAuthTag()]).toString("base64url")}`;
}

export function unseal<T>(token: string | undefined, purpose: string): T | null {
  if (!token || !token.startsWith("v1.")) return null;
  try {
    const raw = Buffer.from(token.slice(3), "base64url");
    if (raw.length < 12 + 16 + 1) return null;
    const iv = raw.subarray(0, 12);
    const tag = raw.subarray(raw.length - 16);
    const body = raw.subarray(12, raw.length - 16);
    const decipher = createDecipheriv("aes-256-gcm", key(), iv);
    decipher.setAAD(Buffer.from(purpose, "utf8"));
    decipher.setAuthTag(tag);
    const plain = Buffer.concat([decipher.update(body), decipher.final()]).toString("utf8");
    return JSON.parse(plain) as T;
  } catch (err) {
    // Tampered cookie, rotated secret, or a missing/short SESSION_SECRET.
    if (err instanceof Error && err.message.includes("SESSION_SECRET")) {
      console.error("session: refusing sessions:", err.message);
    }
    return null;
  }
}

export function randomToken(bytes = 32): string {
  return randomBytes(bytes).toString("base64url");
}

const isProduction = process.env.NODE_ENV === "production";

const baseCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: isProduction,
  path: "/",
};

export async function setSessionCookie(user: SessionUser): Promise<void> {
  const store = await cookies();
  const now = Math.floor(Date.now() / 1000);
  const maxAge = Math.max(60, Math.min(user.expiresAt - now, MAX_SESSION_SECONDS));
  const session: SessionUser = { ...user, expiresAt: Math.min(user.expiresAt, now + maxAge) };
  let sealed = seal(session, SESSION_COOKIE);
  if (sealed.length > MAX_COOKIE_BYTES) {
    // The ID token is only needed as id_token_hint at sign-out; drop it rather
    // than lose the whole session to the browser's cookie size limit.
    console.warn("session: cookie too large, dropping id_token");
    sealed = seal({ ...session, idToken: undefined }, SESSION_COOKIE);
  }
  store.set(SESSION_COOKIE, sealed, { ...baseCookieOptions, maxAge });
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const store = await cookies();
  const user = unseal<SessionUser>(store.get(SESSION_COOKIE)?.value, SESSION_COOKIE);
  if (!user || typeof user.sub !== "string" || !user.sub || typeof user.accessToken !== "string") return null;
  if (!user.expiresAt || user.expiresAt * 1000 < Date.now()) return null;
  return user;
}

/** True when the user signed in at the IdP within the last few minutes. */
export function hasRecentAuth(user: SessionUser): boolean {
  if (!user.authTime) return false;
  const age = Math.floor(Date.now() / 1000) - user.authTime;
  return age >= -60 && age <= RECENT_AUTH_SECONDS;
}

export async function clearSession(): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, "", { ...baseCookieOptions, maxAge: 0 });
  store.set(STATE_COOKIE, "", { ...baseCookieOptions, maxAge: 0 });
}

export async function setOauthStateCookie(state: OauthState): Promise<void> {
  const store = await cookies();
  store.set(STATE_COOKIE, seal(state, STATE_COOKIE), { ...baseCookieOptions, maxAge: 10 * 60 });
}

export async function consumeOauthStateCookie(): Promise<OauthState | null> {
  const store = await cookies();
  const state = unseal<OauthState>(store.get(STATE_COOKIE)?.value, STATE_COOKIE);
  store.set(STATE_COOKIE, "", { ...baseCookieOptions, maxAge: 0 });
  return state;
}
