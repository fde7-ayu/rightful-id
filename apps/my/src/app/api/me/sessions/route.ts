import { guard, json, readJson, upstreamError } from "@/lib/api";
import { deleteSession, listUserSessions } from "@/lib/zitadel";

export const dynamic = "force-dynamic";

/** GET /api/me/sessions — list the user's active sessions. */
export async function GET(request: Request) {
  const g = await guard(request);
  if (g.response) return g.response;
  try {
    const sessions = await listUserSessions(g.user, 50);
    return json({ sessions });
  } catch (err) {
    return upstreamError("sessions GET", err, "failed_to_load");
  }
}

/** DELETE /api/me/sessions — end one of the user's own sessions.
 *  Body: {sessionId}. Runs with the user's token, so ZITADEL refuses any
 *  session that is not theirs. */
export async function DELETE(request: Request) {
  const g = await guard(request);
  if (g.response) return g.response;
  const body = await readJson<{ sessionId: string }>(request);
  const sessionId = typeof body?.sessionId === "string" ? body.sessionId : "";
  if (!sessionId) return json({ error: "session_id_required" }, 400);
  try {
    await deleteSession(g.user, sessionId);
    return json({ ok: true });
  } catch (err) {
    return upstreamError("sessions DELETE", err);
  }
}
