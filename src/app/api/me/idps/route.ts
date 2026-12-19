import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { listIdpLinks, removeIdpLink } from "@/lib/zitadel";

export const dynamic = "force-dynamic";

/** GET /api/me/idps — list linked external identity providers. */
export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  try {
    const links = await listIdpLinks(user.sub);
    return NextResponse.json({ links });
  } catch (err) {
    console.error("idps GET failed", err);
    return NextResponse.json({ error: "failed_to_load" }, { status: 502 });
  }
}

/** DELETE /api/me/idps — unlink an IdP. Body: {idpId, linkedUserId}. */
export async function DELETE(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  let body: { idpId?: string; linkedUserId?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }
  if (!body.idpId || !body.linkedUserId) {
    return NextResponse.json({ error: "idp_id_and_linked_user_id_required" }, { status: 400 });
  }
  try {
    await removeIdpLink(user.sub, body.idpId, body.linkedUserId);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("idps DELETE failed", err);
    return NextResponse.json({ error: "failed" }, { status: 502 });
  }
}