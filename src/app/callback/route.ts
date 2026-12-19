import { NextResponse } from "next/server";
import { completeLogin } from "@/lib/oidc";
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

  if (oauthError) {
    return NextResponse.redirect(new URL(`/?error=${encodeURIComponent(oauthError)}`, url.origin), 302);
  }
  if (!code || !state) {
    return NextResponse.redirect(new URL("/?error=invalid_request", url.origin), 302);
  }

  const expectedState = await consumeOauthStateCookie();
  if (!expectedState || expectedState !== state) {
    return NextResponse.redirect(new URL("/?error=state_mismatch", url.origin), 302);
  }

  try {
    const user = await completeLogin(code);
    await setSessionCookie(user);
    return NextResponse.redirect(new URL("/account", url.origin), 302);
  } catch (err) {
    console.error("callback: login failed", err);
    return NextResponse.redirect(new URL("/?error=login_failed", url.origin), 302);
  }
}
