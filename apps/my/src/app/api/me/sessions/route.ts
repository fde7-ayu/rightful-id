import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { deleteSession, listUserSessions } from "@/lib/zitadel";

export const dynamic = "force-dynamic";

/** GET /api/me/sessions — list the user's active sessions. */
export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  try {
    const sessions = await listUserSessions(user.sub, 50);
    return NextResponse.json({ sessions });
  } catch (err) {
    console.error("sessions GET failed", err);
    return NextResponse.json({ error: "failed_to_load" }, { status: 502 });
  }
}

/** DELETE /api/me/sessions — revoke a session. Body: {sessionId}. */
export async function DELETE(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  let body: { sessionId?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }
  if (!body.sessionId) return NextResponse.json({ error: "session_id_required" }, { status: 400 });
  try {
    await deleteSession(body.sessionId);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("sessions DELETE failed", err);
    return NextResponse.json({ error: "failed" }, { status: 502 });
  }
}