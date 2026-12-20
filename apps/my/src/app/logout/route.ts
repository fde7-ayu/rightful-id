import { NextResponse } from "next/server";
import { config, endpoints } from "@/lib/config";
import { clearSession, getSessionUser } from "@/lib/session";

export const dynamic = "force-dynamic";

/**
 * Full sign-out: clear the local portal session AND end the IdP session.
 *
 * Clearing only the portal cookie is not enough: the Zitadel session at
 * id.rightfulstack.com stays alive, so the next authorize request silently
 * re-authenticates the user and it looks like sign-out "did nothing".
 * Redirecting to the OIDC end_session endpoint with the stored id_token as
 * `id_token_hint` terminates the IdP session server-side. After end_session
 * the browser returns to this portal's landing page.
 */
async function handle(): Promise<NextResponse> {
  const user = await getSessionUser();
  await clearSession();

  const params = new URLSearchParams();
  if (user?.idToken) params.set("id_token_hint", user.idToken);
  params.set("client_id", config.clientId);
  params.set("post_logout_redirect_uri", `${config.publicOrigin}/`);

  return NextResponse.redirect(`${endpoints.endSession}?${params.toString()}`, 303);
}

export async function GET(): Promise<NextResponse> {
  return handle();
}

export async function POST(): Promise<NextResponse> {
  return handle();
}
