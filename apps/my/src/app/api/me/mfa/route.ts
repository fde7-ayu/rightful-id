import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import {
  addOtpEmail,
  addOtpSms,
  generateRecoveryCodes,
  listPasskeys,
  registerTotp,
  removeOtpEmail,
  removeOtpSms,
  removePasskey,
  removeRecoveryCodes,
  removeTotp,
  verifyTotp,
} from "@/lib/zitadel";

export const dynamic = "force-dynamic";

/** GET /api/me/mfa — overview of multi-factor methods. */
export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  try {
    const passkeys = await listPasskeys(user.sub);
    return NextResponse.json({ passkeys });
  } catch (err) {
    console.error("mfa GET failed", err);
    return NextResponse.json({ error: "failed_to_load" }, { status: 502 });
  }
}

type Action =
  | { action: "register-totp" }
  | { action: "verify-totp"; code: string }
  | { action: "remove-totp" }
  | { action: "add-otp-email" }
  | { action: "remove-otp-email" }
  | { action: "add-otp-sms" }
  | { action: "remove-otp-sms" }
  | { action: "generate-recovery-codes" }
  | { action: "remove-recovery-codes" }
  | { action: "remove-passkey"; passkeyId: string };

/** POST /api/me/mfa — perform an MFA action. */
export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  let body: Action;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }
  try {
    switch (body.action) {
      case "register-totp": {
        const res = await registerTotp(user.sub);
        // email is echoed so the portal can render the QR with the Rightful ID
        // issuer label instead of the default Zitadel one.
        return NextResponse.json({ ok: true, secret: res.secret, uri: res.uri, email: user.email ?? "" });
      }
      case "verify-totp": {
        const code = (body.code ?? "").trim();
        if (!code) return NextResponse.json({ error: "code_required" }, { status: 400 });
        try {
          await verifyTotp(user.sub, code);
          return NextResponse.json({ ok: true });
        } catch (err) {
          // Zitadel rejects a wrong/expired TOTP with InvalidArgument +
          // Errors.User.MFA.OTP.InvalidCode; surface that distinctly so the UI
          // can give the user an actionable hint instead of a generic failure.
          const msg = String((err as Error)?.message ?? "");
          if (/InvalidCode|InvalidArgument|invalid code/i.test(msg)) {
            return NextResponse.json({ error: "invalid_code" }, { status: 400 });
          }
          console.error("verify-totp failed", err);
          return NextResponse.json({ error: "failed" }, { status: 502 });
        }
      }
      case "remove-totp":
        await removeTotp(user.sub);
        return NextResponse.json({ ok: true });
      case "add-otp-email":
        await addOtpEmail(user.sub);
        return NextResponse.json({ ok: true });
      case "remove-otp-email":
        await removeOtpEmail(user.sub);
        return NextResponse.json({ ok: true });
      case "add-otp-sms":
        await addOtpSms(user.sub);
        return NextResponse.json({ ok: true });
      case "remove-otp-sms":
        await removeOtpSms(user.sub);
        return NextResponse.json({ ok: true });
      case "generate-recovery-codes": {
        const res = await generateRecoveryCodes(user.sub);
        return NextResponse.json({ ok: true, recoveryCodes: res.recoveryCodes ?? [] });
      }
      case "remove-recovery-codes":
        await removeRecoveryCodes(user.sub);
        return NextResponse.json({ ok: true });
      case "remove-passkey": {
        if (!body.passkeyId) return NextResponse.json({ error: "passkey_id_required" }, { status: 400 });
        await removePasskey(user.sub, body.passkeyId);
        return NextResponse.json({ ok: true });
      }
      default:
        return NextResponse.json({ error: "unknown_action" }, { status: 400 });
    }
  } catch (err) {
    console.error("mfa POST failed", err);
    return NextResponse.json({ error: "failed" }, { status: 502 });
  }
}