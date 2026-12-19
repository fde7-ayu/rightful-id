import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { getUser, resendEmailCode, setEmail, verifyEmail } from "@/lib/zitadel";

export const dynamic = "force-dynamic";

/** GET /api/me/email — current email + verification state. */
export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  try {
    const res = await getUser(user.sub);
    const email = res.user.human?.email?.email ?? "";
    return NextResponse.json({ email, verified: res.user.human?.email?.isVerified ?? false });
  } catch (err) {
    console.error("email GET failed", err);
    return NextResponse.json({ error: "failed_to_load" }, { status: 502 });
  }
}

/** PUT /api/me/email — change email. Body: {email}. Sends a verification code
 *  to the new address. */
export async function PUT(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  let body: { email?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }
  const email = (body.email ?? "").trim();
  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return NextResponse.json({ error: "invalid_email" }, { status: 400 });
  }
  try {
    await setEmail(user.sub, email);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("email PUT failed", err);
    return NextResponse.json({ error: "failed_to_save" }, { status: 502 });
  }
}

/** POST /api/me/email — action: {action:"verify", code} | {action:"resend"}. */
export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  let body: { action?: string; code?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }
  try {
    if (body.action === "verify") {
      const code = (body.code ?? "").trim();
      if (!code) return NextResponse.json({ error: "code_required" }, { status: 400 });
      await verifyEmail(user.sub, code);
      return NextResponse.json({ ok: true });
    }
    if (body.action === "resend") {
      await resendEmailCode(user.sub);
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json({ error: "unknown_action" }, { status: 400 });
  } catch (err) {
    console.error("email POST failed", err);
    return NextResponse.json({ error: "failed" }, { status: 502 });
  }
}