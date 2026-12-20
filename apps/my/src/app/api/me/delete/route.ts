import { guard, json, readJson, upstreamError } from "@/lib/api";
import { clearSession } from "@/lib/session";
import { deleteAccount } from "@/lib/zitadel-admin";

export const dynamic = "force-dynamic";

/** DELETE /api/me/delete — permanently delete the signed-in account.
 *  Needs a sign-in within the last few minutes (otherwise 403
 *  reauth_required) and the body {confirm: "DELETE"}. The admin token is used
 *  (see lib/zitadel-admin.ts); the target is always the session's own user. */
export async function DELETE(request: Request) {
  const g = await guard(request, { recentAuth: true });
  if (g.response) return g.response;
  const body = await readJson<{ confirm: string }>(request);
  if (body?.confirm !== "DELETE") return json({ error: "confirmation_required" }, 400);
  try {
    await deleteAccount(g.user);
    await clearSession();
    return json({ ok: true });
  } catch (err) {
    return upstreamError("delete", err, "failed_to_delete");
  }
}
