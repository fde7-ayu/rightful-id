import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { getUser, getMetadata, updateHumanProfile } from "@/lib/zitadel";

export const dynamic = "force-dynamic";

/** GET /api/me/profile — full profile of the signed-in user (name, email,
 *  avatar from metadata). */
export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  try {
    const [res, meta] = await Promise.all([getUser(user.sub), getMetadata(user.sub)]);
    const u = res.user;
    return NextResponse.json({
      userId: u.userId,
      givenName: u.human?.profile?.givenName ?? "",
      familyName: u.human?.profile?.familyName ?? "",
      nickName: u.human?.profile?.nickName ?? "",
      displayName: u.human?.profile?.displayName ?? "",
      preferredLanguage: u.human?.profile?.preferredLanguage ?? "",
      gender: u.human?.profile?.gender ?? "",
      email: u.human?.email?.email ?? "",
      emailVerified: u.human?.email?.isVerified ?? false,
      phone: u.human?.phone?.phone ?? "",
      phoneVerified: u.human?.phone?.isVerified ?? false,
      state: u.state ?? "",
      createdAt: u.details?.creationDate ?? "",
      changeDate: u.details?.changeDate ?? "",
      passwordChanged: u.human?.passwordChanged ?? "",
      avatar: meta["avatar"] ?? null, // base64 jpeg
    });
  } catch (err) {
    console.error("profile GET failed", err);
    return NextResponse.json({ error: "failed_to_load" }, { status: 502 });
  }
}

/** PUT /api/me/profile — update name fields. Body: {givenName, familyName,
 *  nickName?, preferredLanguage?} */
export async function PUT(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  let body: {
    givenName?: string;
    familyName?: string;
    nickName?: string;
    preferredLanguage?: string;
    gender?: string;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }
  const givenName = (body.givenName ?? "").trim();
  const familyName = (body.familyName ?? "").trim();
  if (!givenName || !familyName) {
    return NextResponse.json({ error: "name_required" }, { status: 400 });
  }
  if (givenName.length > 200 || familyName.length > 200) {
    return NextResponse.json({ error: "name_too_long" }, { status: 400 });
  }
  try {
    await updateHumanProfile(user.sub, {
      givenName,
      familyName,
      nickName: body.nickName?.trim() || undefined,
      preferredLanguage: body.preferredLanguage?.trim() || undefined,
      gender: body.gender?.trim() || undefined,
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("profile PUT failed", err);
    return NextResponse.json({ error: "failed_to_save" }, { status: 502 });
  }
}