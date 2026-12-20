import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { setMetadata } from "@/lib/zitadel";

export const dynamic = "force-dynamic";

const MAX_AVATAR_BYTES = 400_000; // base64 payload cap (~300 KB image)

/** POST /api/me/avatar — store the user's profile photo.
 *  Body: { data: "<base64 jpeg>" } — the client resizes to 256px before
 *  sending, so the payload stays well under the Zitadel metadata limit. */
export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  let body: { data?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }
  const data = (body.data ?? "").trim();
  if (!data) return NextResponse.json({ error: "data_required" }, { status: 400 });
  if (!/^data:image\/(jpeg|png|webp);base64,/.test(data) && !/^[A-Za-z0-9+/=]+$/.test(data.slice(0, 64))) {
    return NextResponse.json({ error: "invalid_image" }, { status: 400 });
  }
  const payload = data.startsWith("data:") ? data.slice(data.indexOf(",") + 1) : data;
  if (payload.length > MAX_AVATAR_BYTES) {
    return NextResponse.json({ error: "image_too_large" }, { status: 413 });
  }
  try {
    await setMetadata(user.sub, [{ key: "avatar", value: payload }]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("avatar POST failed", err);
    return NextResponse.json({ error: "failed_to_save" }, { status: 502 });
  }
}

/** DELETE /api/me/avatar — remove the stored photo (empty value deletes the
 *  metadata entry in Zitadel). */
export async function DELETE() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  try {
    await setMetadata(user.sub, [{ key: "avatar", value: "" }]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("avatar DELETE failed", err);
    return NextResponse.json({ error: "failed_to_save" }, { status: 502 });
  }
}