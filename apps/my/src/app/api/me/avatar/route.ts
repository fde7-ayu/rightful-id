import { guard, json, readJson, upstreamError } from "@/lib/api";
import { removeAvatar, setAvatar } from "@/lib/zitadel-admin";

export const dynamic = "force-dynamic";

/** Largest decoded image accepted (the client resizes to 256px JPEG first). */
const MAX_AVATAR_BYTES = 300_000;

/** Which image the bytes really are, by their magic number. */
function sniffImage(bytes: Buffer): "jpeg" | "png" | "webp" | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpeg";
  if (bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (bytes.length >= 12 && bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP") return "webp";
  return null;
}

/** POST /api/me/avatar — store the user's profile photo.
 *  Body: { data: "<base64 image>" or "data:image/(jpeg|png|webp);base64,..." }.
 *  Uses the admin token (see lib/zitadel-admin.ts); the target user is always
 *  the signed-in user from the session. */
export async function POST(request: Request) {
  const g = await guard(request);
  if (g.response) return g.response;
  const body = await readJson<{ data: string }>(request);
  const data = typeof body?.data === "string" ? body.data.trim() : "";
  if (!data) return json({ error: "data_required" }, 400);

  let payload = data;
  if (data.startsWith("data:")) {
    const m = /^data:image\/(jpeg|png|webp);base64,(.*)$/s.exec(data);
    if (!m) return json({ error: "invalid_image" }, 400);
    payload = m[2];
  }
  // Rough size gate before decoding (base64 is 4/3 of the bytes).
  if (payload.length > Math.ceil((MAX_AVATAR_BYTES * 4) / 3) + 4) return json({ error: "image_too_large" }, 413);
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(payload)) return json({ error: "invalid_image" }, 400);
  const bytes = Buffer.from(payload, "base64");
  if (bytes.length === 0) return json({ error: "invalid_image" }, 400);
  if (bytes.length > MAX_AVATAR_BYTES) return json({ error: "image_too_large" }, 413);
  if (!sniffImage(bytes)) return json({ error: "invalid_image" }, 400);

  try {
    // Store the canonical encoding of the checked bytes, nothing else.
    await setAvatar(g.user, bytes.toString("base64"));
    return json({ ok: true });
  } catch (err) {
    return upstreamError("avatar POST", err, "failed_to_save");
  }
}

/** DELETE /api/me/avatar — remove the stored photo. */
export async function DELETE(request: Request) {
  const g = await guard(request);
  if (g.response) return g.response;
  try {
    await removeAvatar(g.user);
    return json({ ok: true });
  } catch (err) {
    return upstreamError("avatar DELETE", err, "failed_to_save");
  }
}
