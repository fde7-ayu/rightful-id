import { NextResponse } from "next/server";
import { passwordSignin } from "@/lib/auth-login";
import { config } from "@/lib/config";
import { findUserIdByEmail, userHasSecondFactor } from "@/lib/db";
import { newState, setSessionCookie } from "@/lib/session";

export const dynamic = "force-dynamic";

/**
 * Handles the portal's email/password sign-in form (POST from the landing page).
 *
 * Safety model:
 *  - Users WITH a second factor are never password-checked here; they are sent
 *    to the hosted login so their MFA challenge is enforced there. (The raw
 *    CreateSession/CreateCallback endpoints do not enforce MFA on their own.)
 *  - Unknown emails and wrong passwords return the same generic error, so the
 *    endpoint cannot be used to enumerate accounts.
 *  - Everyone else is verified by attempting the password sign-in; success means
 *    the credentials are valid and no second factor is pending.
 */
export async function POST(request: Request) {
  const form = await request.formData();
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");

  // Railway containers see Host: 0.0.0.0:8080, so request.url cannot be used
  // to build absolute redirects — always resolve against publicOrigin.
  const origin = config.publicOrigin;
  const fail = () => NextResponse.redirect(`${origin}/?error=login_failed`, 302);

  if (!email || !password) {
    return fail();
  }

  let userId: string | null;
  try {
    userId = await findUserIdByEmail(email);
  } catch {
    return fail();
  }
  if (!userId) {
    return fail();
  }

  // A second factor is on file → send to the hosted login so MFA is enforced there.
  try {
    if (await userHasSecondFactor(userId)) {
      return NextResponse.redirect(`${origin}/login`, 302);
    }
  } catch {
    return fail();
  }

  try {
    const user = await passwordSignin(userId, password, newState());
    await setSessionCookie(user);
    return NextResponse.redirect(`${origin}/account`, 302);
  } catch {
    // Wrong password, no password, or any backend failure look the same.
    return fail();
  }
}
