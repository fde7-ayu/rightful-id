import { guard, json, readJson, upstreamError } from "@/lib/api";
import { getMetadata, getUser, updateHumanProfile } from "@/lib/zitadel";

export const dynamic = "force-dynamic";

const GENDERS = new Set(["GENDER_UNSPECIFIED", "GENDER_FEMALE", "GENDER_MALE", "GENDER_DIVERSE"]);

/** GET /api/me/profile — full profile of the signed-in user (name, email,
 *  avatar from metadata). */
export async function GET(request: Request) {
  const g = await guard(request);
  if (g.response) return g.response;
  try {
    const [res, meta] = await Promise.all([getUser(g.user), getMetadata(g.user).catch(() => ({}) as Record<string, string>)]);
    const u = res.user;
    return json({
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
    return upstreamError("profile GET", err, "failed_to_load");
  }
}

/** PUT /api/me/profile — update name fields. Body: {givenName, familyName,
 *  nickName?, preferredLanguage?, gender?} */
export async function PUT(request: Request) {
  const g = await guard(request);
  if (g.response) return g.response;
  const body = await readJson<{
    givenName: string;
    familyName: string;
    nickName: string;
    preferredLanguage: string;
    gender: string;
  }>(request);
  if (!body) return json({ error: "invalid_body" }, 400);
  const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const givenName = str(body.givenName);
  const familyName = str(body.familyName);
  const nickName = str(body.nickName);
  const preferredLanguage = str(body.preferredLanguage);
  const gender = str(body.gender);
  if (!givenName || !familyName) return json({ error: "name_required" }, 400);
  if (givenName.length > 200 || familyName.length > 200 || nickName.length > 200) {
    return json({ error: "name_too_long" }, 400);
  }
  if (preferredLanguage && !/^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/.test(preferredLanguage)) {
    return json({ error: "invalid_language" }, 400);
  }
  if (gender && !GENDERS.has(gender)) return json({ error: "invalid_gender" }, 400);
  try {
    await updateHumanProfile(g.user, {
      givenName,
      familyName,
      nickName: nickName || undefined,
      preferredLanguage: preferredLanguage || undefined,
      gender: gender || undefined,
    });
    return json({ ok: true });
  } catch (err) {
    return upstreamError("profile PUT", err, "failed_to_save");
  }
}
