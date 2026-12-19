import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { setPassword } from "@/lib/zitadel";

export const dynamic = "force-dynamic";

/** POST /api/me/password — change the password. The current password is
 *  verified by the Zitadel core itself (failed attempts are tracked there).
 *  Body: { currentPassword, newPassword } */
export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  let body: { currentPassword?: string; newPassword?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }
  const currentPassword = body.currentPassword ?? "";
  const newPassword = body.newPassword ?? "";
  if (!currentPassword || !newPassword) {
    return NextResponse.json({ error: "missing_fields" }, { status: 400 });
  }
  if (newPassword.length < 8 || newPassword.length > 200) {
    return NextResponse.json({ error: "password_too_short" }, { status: 400 });
  }
  if (newPassword === currentPassword) {
    return NextResponse.json({ error: "same_password" }, { status: 400 });
  }
  try {
    await setPassword(user.sub, currentPassword, newPassword);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = String(err);
    const lower = message.toLowerCase();
    if (lower.includes("complexity") || lower.includes("policy")) {
      return NextResponse.json({ error: "password_policy" }, { status: 400 });
    }
    // Wrong current password surfaces as a CredentialsCheckError from the core.
    if (message.includes("Password is invalid") || message.includes("(400)")) {
      return NextResponse.json({ error: "wrong_current_password" }, { status: 400 });
    }
    console.error("password POST failed", err);
    return NextResponse.json({ error: "failed_to_change" }, { status: 502 });
  }
}