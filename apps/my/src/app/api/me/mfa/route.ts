import { guard, json, readJson, reauthRequired, upstreamError } from "@/lib/api";
import { hasRecentAuth } from "@/lib/session";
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
  ZitadelError,
} from "@/lib/zitadel";

export const dynamic = "force-dynamic";

/** GET /api/me/mfa — overview of multi-factor methods. */
export async function GET(request: Request) {
  const g = await guard(request);
  if (g.response) return g.response;
  try {
    const passkeys = await listPasskeys(g.user);
    return json({ passkeys });
  } catch (err) {
    return upstreamError("mfa GET", err, "failed_to_load");
  }
}

/** Actions that weaken the account or reveal secrets need a recent sign-in. */
const NEEDS_RECENT_AUTH = new Set([
  "remove-totp",
  "remove-otp-email",
  "remove-otp-sms",
  "generate-recovery-codes",
  "remove-recovery-codes",
  "remove-passkey",
]);

/** POST /api/me/mfa — perform an MFA action on the signed-in user. */
export async function POST(request: Request) {
  const g = await guard(request);
  if (g.response) return g.response;
  const user = g.user;
  const body = await readJson<{ action: string; code: string; passkeyId: string }>(request);
  if (!body || typeof body.action !== "string") return json({ error: "invalid_body" }, 400);
  if (NEEDS_RECENT_AUTH.has(body.action) && !hasRecentAuth(user)) return reauthRequired();

  try {
    switch (body.action) {
      case "register-totp": {
        const res = await registerTotp(user);
        // email is echoed so the portal can render the QR with the Rightful ID
        // issuer label instead of the default Zitadel one.
        return json({ ok: true, secret: res.secret, uri: res.uri, email: user.email ?? "" });
      }
      case "verify-totp": {
        const code = typeof body.code === "string" ? body.code.trim() : "";
        if (!/^\d{6,8}$/.test(code)) return json({ error: "invalid_code" }, 400);
        try {
          await verifyTotp(user, code);
          return json({ ok: true });
        } catch (err) {
          // A wrong/expired code is InvalidArgument (HTTP 400) from ZITADEL.
          if (err instanceof ZitadelError && err.status === 400) return json({ error: "invalid_code" }, 400);
          throw err;
        }
      }
      case "remove-totp":
        await removeTotp(user);
        return json({ ok: true });
      case "add-otp-email":
        await addOtpEmail(user);
        return json({ ok: true });
      case "remove-otp-email":
        await removeOtpEmail(user);
        return json({ ok: true });
      case "add-otp-sms":
        await addOtpSms(user);
        return json({ ok: true });
      case "remove-otp-sms":
        await removeOtpSms(user);
        return json({ ok: true });
      case "generate-recovery-codes": {
        const res = await generateRecoveryCodes(user);
        return json({ ok: true, recoveryCodes: res.recoveryCodes ?? [] });
      }
      case "remove-recovery-codes":
        await removeRecoveryCodes(user);
        return json({ ok: true });
      case "remove-passkey": {
        const id = typeof body.passkeyId === "string" ? body.passkeyId : "";
        if (!id) return json({ error: "passkey_id_required" }, 400);
        await removePasskey(user, id);
        return json({ ok: true });
      }
      default:
        return json({ error: "unknown_action" }, 400);
    }
  } catch (err) {
    return upstreamError(`mfa POST ${body.action}`, err);
  }
}
