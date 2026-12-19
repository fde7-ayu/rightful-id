import { config, endpoints } from "./config";
import { exchangeCode, fetchUserinfo } from "./oidc";
import type { SessionUser } from "./session";

/**
 * Server-side (resource-owner) password sign-in against the Zitadel core.
 *
 * This powers the portal's own email/password form. It is intentionally used
 * only for users WITHOUT a second authentication factor — callers must check
 * `userHasSecondFactor()` first and send everyone else to the hosted login so
 * their MFA challenge is enforced there. The raw CreateSession/CreateCallback
 * gRPC-gateway endpoints do NOT enforce MFA on their own.
 *
 * Flow:
 *   1. Start an OIDC authorization request (GET /oauth/v2/authorize) and read
 *      the `authRequest` id out of the redirect Location.
 *   2. CreateSession with the user's password (PAT-authenticated).
 *   3. CreateCallback(authRequestId, session) → OIDC callback URL with a code.
 *   4. Exchange the code and fetch userinfo to build the portal session.
 */

function coreUrl(): string {
  return (process.env.ZITADEL_CORE_URL ?? config.issuer).replace(/\/+$/, "");
}

function pat(): string {
  const value = process.env.ZITADEL_PAT;
  if (!value) throw new Error("Missing required environment variable: ZITADEL_PAT");
  return value;
}

async function coreCall(method: string, path: string, body: unknown): Promise<Record<string, unknown>> {
  const res = await fetch(`${coreUrl()}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${pat()}`,
      "x-zitadel-instance-host": "id.rightfulstack.com",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  const text = await res.text();
  if (!res.ok) {
    // Surface only a stable, non-leaky marker; never echo Zitadel's message.
    throw new SigninError(res.status === 401 || res.status === 403 ? "invalid_credentials" : "signin_failed");
  }
  try {
    return (text ? JSON.parse(text) : {}) as Record<string, unknown>;
  } catch {
    throw new SigninError("signin_failed");
  }
}

/** Distinguishes "bad credentials" from other failures without leaking detail. */
export class SigninError extends Error {
  constructor(public code: "invalid_credentials" | "signin_failed" | "mfa_required") {
    super(code);
  }
}

/** Step 1: begin an OIDC auth request and return its id (V2_...). */
async function startAuthRequest(state: string): Promise<string> {
  const params = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    response_type: "code",
    scope: config.scopes,
    state,
  });
  const res = await fetch(`${endpoints.authorize}?${params.toString()}`, {
    redirect: "manual",
    cache: "no-store",
  });
  const location = res.headers.get("location") ?? "";
  const match = location.match(/[?&]authRequest=([^&]+)/);
  if (!match?.[1]) {
    throw new SigninError("signin_failed");
  }
  return decodeURIComponent(match[1]);
}

/** Steps 2–4: verify the password and complete the OIDC code exchange. */
export async function passwordSignin(
  userId: string,
  password: string,
  state: string,
): Promise<SessionUser> {
  // 2. Create session from the password check.
  const session = await coreCall("POST", "/zitadel.session.v2.SessionService/CreateSession", {
    checks: { user: { userId }, password: { password } },
    lifetime: "3600s",
  });
  const sessionId = session.sessionId as string | undefined;
  const sessionToken = session.sessionToken as string | undefined;
  if (!sessionId || !sessionToken) {
    throw new SigninError("invalid_credentials");
  }

  // 3. Complete the OIDC callback to obtain an authorization code.
  const authRequestId = await startAuthRequest(state);
  const callback = await coreCall("POST", "/zitadel.oidc.v2.OIDCService/CreateCallback", {
    authRequestId,
    session: { sessionId, sessionToken },
  });
  const callbackUrl = callback.callbackUrl as string | undefined;
  if (!callbackUrl) {
    throw new SigninError("signin_failed");
  }
  const code = new URL(callbackUrl).searchParams.get("code");
  if (!code) {
    throw new SigninError("signin_failed");
  }

  // 4. Exchange the code and build the portal session user.
  const tokens = await exchangeCode(code);
  const userinfo = await fetchUserinfo(tokens.access_token);
  const expiresIn = tokens.expires_in ?? 3600;
  return {
    sub: userinfo.sub,
    name: userinfo.name,
    email: userinfo.email,
    emailVerified: userinfo.email_verified,
    picture: userinfo.picture,
    accessToken: tokens.access_token,
    idToken: tokens.id_token,
    expiresAt: Math.floor(Date.now() / 1000) + expiresIn,
  };
}