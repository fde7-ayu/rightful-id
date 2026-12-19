import { NextResponse } from "next/server";
import { completeLogin } from "@/lib/oidc";
import { config } from "@/lib/config";
import { consumeOauthStateCookie, setSessionCookie } from "@/lib/session";

export const dynamic = "force-dynamic";

/** Handles ?code=...&state= from the OIDC redirect: validates state,
 * exchanges the code for tokens, fetches userinfo, sets the session
 * cookie, and redirects to /account. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const oauthError = url.searchParams.get("error");
  // Railway containers see Host: 0.0.0.0:8080, so request-derived origins are
  // wrong for absolute redirects — use the configured public origin instead.
  const origin = config.publicOrigin;

  if (oauthError) {
    return NextResponse.redirect(new URL(`/?error=${encodeURIComponent(oauthError)}`, origin), 302);
  }
  if (!code || !state) {
    return NextResponse.redirect(new URL("/?error=invalid_request", origin), 302);
  }

  const expectedState = await consumeOauthStateCookie();
  if (!expectedState || expectedState !== state) {
    return NextResponse.redirect(new URL("/?error=state_mismatch", origin), 302);
  }

  try {
    const user = await completeLogin(code);
    await setSessionCookie(user);
    return NextResponse.redirect(new URL("/account", origin), 302);
  } catch (err) {
    console.error("callback: login failed", err);
    return NextResponse.redirect(new URL("/?error=login_failed", origin), 302);
  }
}
