import { NextResponse } from "next/server";
import { buildAuthorizeUrl } from "@/lib/oidc";
import { config } from "@/lib/config";
import { newState, setOauthStateCookie } from "@/lib/session";

export const dynamic = "force-dynamic";

/**
 * Starts the OIDC Authorization Code flow: sets a state cookie and redirects
 * the browser to the hosted login (auth.rightfulstack.com via the issuer),
 * which owns the entire sign-in UX. After a successful login Zitadel redirects
 * back to /callback, which completes the session and sends the user on.
 *
 * `?redirect=<absolute https URL>` is an optional post-login target, validated
 * against this portal's own origin before it is accepted.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const state = newState();
  await setOauthStateCookie(state);

  const target = url.searchParams.get("redirect");
  const safeTarget = sanitizeRedirect(target, config.publicOrigin);
  if (safeTarget) {
    // Remember where to send the user after the OIDC callback completes.
    const store = await import("next/headers").then((m) => m.cookies());
    store.set("rightful_post_login", safeTarget, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 10 * 60,
    });
  }

  return NextResponse.redirect(buildAuthorizeUrl(state), 302);
}

/**
 * Only same-origin https targets are allowed (open-redirect protection):
 * the value must parse as a URL on this portal's own public origin.
 */
function sanitizeRedirect(raw: string | null, origin: string): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.origin !== origin) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}