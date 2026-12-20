import { NextResponse } from "next/server";
import { buildAuthorizeUrl, newOauthState, safeReturnTo } from "@/lib/oidc";
import { setOauthStateCookie } from "@/lib/session";

export const dynamic = "force-dynamic";

/**
 * Starts the OIDC Authorization Code flow (PKCE + state + nonce): stores the
 * round-trip secrets in an encrypted, short-lived cookie and redirects the
 * browser to the hosted login, which owns the entire sign-in UX. After a
 * successful login ZITADEL redirects back to /callback.
 *
 * Query parameters:
 * - `redirect` — optional post-login target; only a path on this portal is
 *   accepted (see safeReturnTo), anything else falls back to /account.
 * - `reauth=1` — force a fresh sign-in (prompt=login) before a sensitive
 *   action; the callback records the new auth_time.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const returnTo = safeReturnTo(url.searchParams.get("redirect"));
  const reauth = url.searchParams.get("reauth") === "1";
  try {
    const st = newOauthState(returnTo, reauth);
    await setOauthStateCookie(st);
    return NextResponse.redirect(buildAuthorizeUrl(st), 302);
  } catch (err) {
    console.error("login: cannot start sign-in", err instanceof Error ? err.message : err);
    return new NextResponse("Sign-in is not available right now.", { status: 503 });
  }
}
