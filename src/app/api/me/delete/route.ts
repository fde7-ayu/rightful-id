import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { deleteUser } from "@/lib/zitadel";

export const dynamic = "force-dynamic";

/** DELETE /api/me/delete — permanently delete the signed-in account.
 *  Body: {confirm: "DELETE"} required as a safety guard. */
export async function DELETE(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  let body: { confirm?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }
  if (body.confirm !== "DELETE") {
    return NextResponse.json({ error: "confirmation_required" }, { status: 400 });
  }
  try {
    await deleteUser(user.sub);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("delete failed", err);
    return NextResponse.json({ error: "failed_to_delete" }, { status: 502 });
  }
}