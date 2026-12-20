import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { addPasswordlessRegistration, listPasswordless, removePasswordless, sendPasswordlessRegistration } from "@/lib/zitadel";

export const dynamic = "force-dynamic";

/** GET /api/me/passwordless — list passwordless methods. */
export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  try {
    const entries = await listPasswordless(user.sub);
    return NextResponse.json({ entries });
  } catch (err) {
    console.error("passwordless GET failed", err);
    return NextResponse.json({ error: "failed_to_load" }, { status: 502 });
  }
}

/** POST /api/me/passwordless — action: {action:"register"} generates a
 *  registration link; {action:"send"} emails it. */
export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  let body: { action?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }
  try {
    if (body.action === "register") {
      const res = await addPasswordlessRegistration(user.sub);
      return NextResponse.json({ ok: true, link: res.link ?? null, expiration: res.expiration ?? null });
    }
    if (body.action === "send") {
      await sendPasswordlessRegistration(user.sub);
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json({ error: "unknown_action" }, { status: 400 });
  } catch (err) {
    console.error("passwordless POST failed", err);
    return NextResponse.json({ error: "failed" }, { status: 502 });
  }
}

/** DELETE /api/me/passwordless — remove a passwordless method. Body: {tokenId}. */
export async function DELETE(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  let body: { tokenId?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }
  if (!body.tokenId) return NextResponse.json({ error: "token_id_required" }, { status: 400 });
  try {
    await removePasswordless(user.sub, body.tokenId);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("passwordless DELETE failed", err);
    return NextResponse.json({ error: "failed" }, { status: 502 });
  }
}