import { guard, json, readJson, upstreamError } from "@/lib/api";
import { getUser, resendEmailCode, setEmail, verifyEmail } from "@/lib/zitadel";

export const dynamic = "force-dynamic";

/** GET /api/me/email — current email + verification state. */
export async function GET(request: Request) {
  const g = await guard(request);
  if (g.response) return g.response;
  try {
    const res = await getUser(g.user);
    return json({ email: res.user.human?.email?.email ?? "", verified: res.user.human?.email?.isVerified ?? false });
  } catch (err) {
    return upstreamError("email GET", err, "failed_to_load");
  }
}

/** PUT /api/me/email — change email. Body: {email}. Sends a verification code
 *  to the new address. Needs a recent sign-in: a changed email address is the
 *  usual first step of an account takeover. */
export async function PUT(request: Request) {
  const g = await guard(request, { recentAuth: true });
  if (g.response) return g.response;
  const body = await readJson<{ email: string }>(request);
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  if (!email || email.length > 254 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return json({ error: "invalid_email" }, 400);
  }
  try {
    await setEmail(g.user, email);
    return json({ ok: true });
  } catch (err) {
    return upstreamError("email PUT", err, "failed_to_save");
  }
}

/** POST /api/me/email — action: {action:"verify", code} | {action:"resend"}. */
export async function POST(request: Request) {
  const g = await guard(request);
  if (g.response) return g.response;
  const body = await readJson<{ action: string; code: string }>(request);
  if (!body) return json({ error: "invalid_body" }, 400);
  try {
    if (body.action === "verify") {
      const code = typeof body.code === "string" ? body.code.trim() : "";
      if (!code || code.length > 64) return json({ error: "code_required" }, 400);
      await verifyEmail(g.user, code);
      return json({ ok: true });
    }
    if (body.action === "resend") {
      await resendEmailCode(g.user);
      return json({ ok: true });
    }
    return json({ error: "unknown_action" }, 400);
  } catch (err) {
    return upstreamError("email POST", err);
  }
}
