import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { getUserAccess } from "@/lib/db";

export const dynamic = "force-dynamic";

/** GET /api/me/access — organizations, projects and roles the signed-in user
 *  belongs to (read from the Zitadel projections database). */
export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  try {
    const access = await getUserAccess(user.sub);
    return NextResponse.json(access);
  } catch (err) {
    console.error("access GET failed", err);
    return NextResponse.json({ error: "failed_to_load" }, { status: 502 });
  }
}