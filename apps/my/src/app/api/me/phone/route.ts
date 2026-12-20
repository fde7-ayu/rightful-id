import { guard, json, readJson, upstreamError } from "@/lib/api";
import { getUser, removePhone, resendPhoneCode, setPhone, verifyPhone } from "@/lib/zitadel";

export const dynamic = "force-dynamic";

/** GET /api/me/phone — current phone + verification state. */
export async function GET(request: Request) {
  const g = await guard(request);
  if (g.response) return g.response;
  try {
    const res = await getUser(g.user);
    return json({ phone: res.user.human?.phone?.phone ?? "", verified: res.user.human?.phone?.isVerified ?? false });
  } catch (err) {
    return upstreamError("phone GET", err, "failed_to_load");
  }
}

/** PUT /api/me/phone — add/change phone. Body: {phone}. Sends a verification
 *  code via SMS. Needs a recent sign-in (the phone can receive sign-in codes). */
export async function PUT(request: Request) {
  const g = await guard(request, { recentAuth: true });
  if (g.response) return g.response;
  const body = await readJson<{ phone: string }>(request);
  const phone = typeof body?.phone === "string" ? body.phone.trim() : "";
  if (!phone || !/^\+?[0-9\s-]{6,20}$/.test(phone)) {
    return json({ error: "invalid_phone" }, 400);
  }
  try {
    await setPhone(g.user, phone);
    return json({ ok: true });
  } catch (err) {
    return upstreamError("phone PUT", err, "failed_to_save");
  }
}

/** DELETE /api/me/phone — remove phone number. Needs a recent sign-in. */
export async function DELETE(request: Request) {
  const g = await guard(request, { recentAuth: true });
  if (g.response) return g.response;
  try {
    await removePhone(g.user);
    return json({ ok: true });
  } catch (err) {
    return upstreamError("phone DELETE", err);
  }
}

/** POST /api/me/phone — action: {action:"verify", code} | {action:"resend"}. */
export async function POST(request: Request) {
  const g = await guard(request);
  if (g.response) return g.response;
  const body = await readJson<{ action: string; code: string }>(request);
  if (!body) return json({ error: "invalid_body" }, 400);
  try {
    if (body.action === "verify") {
      const code = typeof body.code === "string" ? body.code.trim() : "";
      if (!code || code.length > 64) return json({ error: "code_required" }, 400);
      await verifyPhone(g.user, code);
      return json({ ok: true });
    }
    if (body.action === "resend") {
      await resendPhoneCode(g.user);
      return json({ ok: true });
    }
    return json({ error: "unknown_action" }, 400);
  } catch (err) {
    return upstreamError("phone POST", err);
  }
}
