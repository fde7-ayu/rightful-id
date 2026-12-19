import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { getUser, removePhone, resendPhoneCode, setPhone, verifyPhone } from "@/lib/zitadel";

export const dynamic = "force-dynamic";

/** GET /api/me/phone — current phone + verification state. */
export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  try {
    const res = await getUser(user.sub);
    const phone = res.user.human?.phone?.phone ?? "";
    return NextResponse.json({ phone, verified: res.user.human?.phone?.isVerified ?? false });
  } catch (err) {
    console.error("phone GET failed", err);
    return NextResponse.json({ error: "failed_to_load" }, { status: 502 });
  }
}

/** PUT /api/me/phone — add/change phone. Body: {phone}. Sends a verification
 *  code via SMS. */
export async function PUT(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  let body: { phone?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }
  const phone = (body.phone ?? "").trim();
  if (!phone || !/^\+?[0-9\s-]{6,20}$/.test(phone)) {
    return NextResponse.json({ error: "invalid_phone" }, { status: 400 });
  }
  try {
    await setPhone(user.sub, phone);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("phone PUT failed", err);
    return NextResponse.json({ error: "failed_to_save" }, { status: 502 });
  }
}

/** DELETE /api/me/phone — remove phone number. */
export async function DELETE() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  try {
    await removePhone(user.sub);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("phone DELETE failed", err);
    return NextResponse.json({ error: "failed" }, { status: 502 });
  }
}

/** POST /api/me/phone — action: {action:"verify", code} | {action:"resend"}. */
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
      await verifyPhone(user.sub, code);
      return NextResponse.json({ ok: true });
    }
    if (body.action === "resend") {
      await resendPhoneCode(user.sub);
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json({ error: "unknown_action" }, { status: 400 });
  } catch (err) {
    console.error("phone POST failed", err);
    return NextResponse.json({ error: "failed" }, { status: 502 });
  }
}