import { NextResponse } from "next/server";
import { buildAuthorizeUrl } from "@/lib/oidc";
import { newState, setOauthStateCookie } from "@/lib/session";

export const dynamic = "force-dynamic";

/** Starts the OIDC Authorization Code flow: sets a state cookie and
 * redirects the browser to the Rightful ID authorize endpoint. */
export async function GET() {
  const state = newState();
  await setOauthStateCookie(state);
  return NextResponse.redirect(buildAuthorizeUrl(state), 302);
}
