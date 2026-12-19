import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { config } from "./config";

/**
 * Hand-rolled session cookie: a JSON payload signed with HMAC-SHA256 using
 * SESSION_SECRET. Format: base64url(payload).base64url(signature).
 * No external dependencies.
 */

export const SESSION_COOKIE = "rightful_session";
export const STATE_COOKIE = "rightful_oauth_state";

export interface SessionUser {
  sub: string;
  name?: string;
  email?: string;
  emailVerified?: boolean;
  picture?: string;
  accessToken: string;
  idToken?: string;
  expiresAt: number; // unix seconds
}

function sign(data: string): string {
  return createHmac("sha256", config.sessionSecret).update(data).digest("base64url");
}

export function seal(value: unknown): string {
  const payload = Buffer.from(JSON.stringify(value), "utf8").toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function unseal<T>(token: string | undefined): T | null {
  if (!token) return null;
  const idx = token.lastIndexOf(".");
  if (idx < 1) return null;
  const payload = token.slice(0, idx);
  const signature = token.slice(idx + 1);
  const expected = sign(payload);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    return JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as T;
  } catch {
    return null;
  }
}

export function newState(): string {
  return randomUUID();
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
  store.set(SESSION_COOKIE, seal(user), {
    ...baseCookieOptions,
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const store = await cookies();
  const user = unseal<SessionUser>(store.get(SESSION_COOKIE)?.value);
  if (!user) return null;
  if (user.expiresAt && user.expiresAt * 1000 < Date.now()) return null;
  return user;
}

export async function clearSession(): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, "", { ...baseCookieOptions, maxAge: 0 });
  store.set(STATE_COOKIE, "", { ...baseCookieOptions, maxAge: 0 });
}

export async function setOauthStateCookie(state: string): Promise<void> {
  const store = await cookies();
  store.set(STATE_COOKIE, state, { ...baseCookieOptions, maxAge: 10 * 60 });
}

export async function consumeOauthStateCookie(): Promise<string | null> {
  const store = await cookies();
  const state = store.get(STATE_COOKIE)?.value ?? null;
  store.set(STATE_COOKIE, "", { ...baseCookieOptions, maxAge: 0 });
  return state;
}
