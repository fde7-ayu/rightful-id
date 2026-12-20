import { NextResponse } from "next/server";
import { completeLogin } from "@/lib/oidc";
import { config } from "@/lib/config";
import { consumeOauthStateCookie, setSessionCookie } from "@/lib/session";

export const dynamic = "force-dynamic";

/** Handles ?code=...&state= from the OIDC redirect: checks state, exchanges
 * the code (with the PKCE verifier), verifies the ID token (signature, issuer,
 * audience, expiry, nonce), sets the encrypted session cookie and redirects
 * to the post-login target (or /account). */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const oauthError = url.searchParams.get("error");
  // Railway containers see Host: 0.0.0.0:8080, so request-derived origins are
  // wrong for absolute redirects — use the configured public origin instead.
  const origin = config.publicOrigin;
  const fail = (reason: string) => NextResponse.redirect(new URL(`/?error=${reason}`, origin), 302);

  const expected = await consumeOauthStateCookie();

  if (oauthError) {
    // Only a fixed set of codes is passed on; the IdP's text is never echoed.
    return fail(oauthError === "access_denied" ? "access_denied" : "login_failed");
  }
  if (!code || !state) return fail("invalid_request");
  if (!expected || expected.state !== state) return fail("state_mismatch");

  try {
    const user = await completeLogin(code, expected);
    await setSessionCookie(user);
    return NextResponse.redirect(new URL(expected.returnTo, origin), 302);
  } catch (err) {
    console.error("callback: login failed:", err instanceof Error ? err.message : err);
    return fail("login_failed");
  }
}
