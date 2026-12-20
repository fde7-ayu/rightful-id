import { NextResponse } from "next/server";
import { config } from "./config";
import { getSessionUser, hasRecentAuth, type SessionUser } from "./session";
import { ZitadelError } from "./zitadel";

/**
 * Shared guard for the /api/me/* route handlers.
 *
 * - Session: the user comes from the encrypted session cookie only. Handlers
 *   never read a user id from the request.
 * - CSRF: state-changing methods must come from this portal's own origin
 *   (Origin header, or Sec-Fetch-Site: same-origin when a browser leaves Origin
 *   out). SameSite=Lax alone does not stop a sibling subdomain.
 * - Recent sign-in: sensitive actions need a sign-in at the IdP within the
 *   last few minutes; otherwise the client is told to re-authenticate.
 */

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

export function json(body: unknown, status = 200): NextResponse {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (origin) return origin === config.publicOrigin;
  return request.headers.get("sec-fetch-site") === "same-origin";
}

export type Guarded = { user: SessionUser; response?: undefined } | { user?: undefined; response: NextResponse };

export async function guard(request: Request, opts: { recentAuth?: boolean } = {}): Promise<Guarded> {
  if (!SAFE_METHODS.has(request.method.toUpperCase()) && !sameOrigin(request)) {
    return { response: json({ error: "forbidden" }, 403) };
  }
  const user = await getSessionUser();
  if (!user) return { response: json({ error: "unauthorized" }, 401) };
  if (opts.recentAuth && !hasRecentAuth(user)) {
    return { response: reauthRequired() };
  }
  return { user };
}

/** 403 telling the client to send the user through a fresh sign-in first. */
export function reauthRequired(): NextResponse {
  return json({ error: "reauth_required" }, 403);
}

/** Parse a JSON object body; null when it is missing or not an object. */
export async function readJson<T extends object>(request: Request): Promise<Partial<T> | null> {
  try {
    const body = (await request.json()) as unknown;
    return body && typeof body === "object" && !Array.isArray(body) ? (body as Partial<T>) : null;
  } catch {
    return null;
  }
}

/**
 * Turn an upstream failure into a short, generic error for the browser and a
 * log line for the server. ZITADEL's own error text never reaches the client.
 */
export function upstreamError(where: string, err: unknown, code = "failed"): NextResponse {
  if (err instanceof ZitadelError) {
    console.error(`${where}: ${err.message} ${err.body}`);
    // The user's token expired or was revoked: make them sign in again.
    if (err.status === 401) return json({ error: "unauthorized" }, 401);
    if (err.status === 400 && err.body === "") return json({ error: "invalid_request" }, 400);
  } else {
    console.error(`${where}:`, err instanceof Error ? err.message : err);
  }
  return json({ error: code }, 502);
}
