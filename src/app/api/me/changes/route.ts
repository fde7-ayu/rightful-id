import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { listUserChanges } from "@/lib/zitadel";

export const dynamic = "force-dynamic";

/** GET /api/me/changes — account activity history (user changes). */
export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const url = new URL(request.url);
  const limit = Math.min(Math.max(Number(url.searchParams.get("limit") ?? 25), 1), 100);
  try {
    const changes = await listUserChanges(user.sub, limit);
    return NextResponse.json({ changes });
  } catch (err) {
    console.error("changes GET failed", err);
    return NextResponse.json({ error: "failed_to_load" }, { status: 502 });
  }
}