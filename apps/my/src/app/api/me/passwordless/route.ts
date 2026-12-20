import { guard, json, readJson, upstreamError } from "@/lib/api";
import { addPasswordlessRegistration, listPasswordless, removePasswordless, sendPasswordlessRegistration } from "@/lib/zitadel";

export const dynamic = "force-dynamic";

/** GET /api/me/passwordless — list passwordless methods. */
export async function GET(request: Request) {
  const g = await guard(request);
  if (g.response) return g.response;
  try {
    const entries = await listPasswordless(g.user);
    return json({ entries });
  } catch (err) {
    return upstreamError("passwordless GET", err, "failed_to_load");
  }
}

/** POST /api/me/passwordless — {action:"register"} creates a registration
 *  link; {action:"send"} emails it. Needs a recent sign-in: the link adds a
 *  new way to sign in to the account. */
export async function POST(request: Request) {
  const g = await guard(request, { recentAuth: true });
  if (g.response) return g.response;
  const body = await readJson<{ action: string }>(request);
  if (!body) return json({ error: "invalid_body" }, 400);
  try {
    if (body.action === "register") {
      const res = await addPasswordlessRegistration(g.user);
      return json({ ok: true, link: res.link ?? null, expiration: res.expiration ?? null });
    }
    if (body.action === "send") {
      await sendPasswordlessRegistration(g.user);
      return json({ ok: true });
    }
    return json({ error: "unknown_action" }, 400);
  } catch (err) {
    return upstreamError("passwordless POST", err);
  }
}

/** DELETE /api/me/passwordless — remove a passwordless method. Body: {tokenId}.
 *  Needs a recent sign-in. */
export async function DELETE(request: Request) {
  const g = await guard(request, { recentAuth: true });
  if (g.response) return g.response;
  const body = await readJson<{ tokenId: string }>(request);
  const tokenId = typeof body?.tokenId === "string" ? body.tokenId : "";
  if (!tokenId) return json({ error: "token_id_required" }, 400);
  try {
    await removePasswordless(g.user, tokenId);
    return json({ ok: true });
  } catch (err) {
    return upstreamError("passwordless DELETE", err);
  }
}
