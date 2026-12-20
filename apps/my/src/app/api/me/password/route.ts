import { guard, json, readJson, upstreamError } from "@/lib/api";
import { setPassword, ZitadelError } from "@/lib/zitadel";

export const dynamic = "force-dynamic";

/** POST /api/me/password — change the password. The current password is
 *  verified by ZITADEL itself (failed attempts are counted and locked there).
 *  Body: { currentPassword, newPassword } */
export async function POST(request: Request) {
  const g = await guard(request);
  if (g.response) return g.response;
  const body = await readJson<{ currentPassword: string; newPassword: string }>(request);
  const currentPassword = typeof body?.currentPassword === "string" ? body.currentPassword : "";
  const newPassword = typeof body?.newPassword === "string" ? body.newPassword : "";
  if (!currentPassword || !newPassword) return json({ error: "missing_fields" }, 400);
  if (newPassword.length < 8 || newPassword.length > 200) return json({ error: "password_too_short" }, 400);
  if (newPassword === currentPassword) return json({ error: "same_password" }, 400);
  try {
    await setPassword(g.user, currentPassword, newPassword);
    return json({ ok: true });
  } catch (err) {
    if (err instanceof ZitadelError && (err.status === 400 || err.status === 412)) {
      const lower = err.body.toLowerCase();
      console.error(`password POST: ${err.message}`);
      if (lower.includes("complexity") || lower.includes("policy")) return json({ error: "password_policy" }, 400);
      return json({ error: "wrong_current_password" }, 400);
    }
    return upstreamError("password POST", err, "failed_to_change");
  }
}
