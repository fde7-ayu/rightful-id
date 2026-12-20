import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { listIdpLinks, listLoginIdps, removeIdpLink } from "@/lib/zitadel";

export const dynamic = "force-dynamic";

/** Map an IdP type constant (IDENTITY_PROVIDER_TYPE_GOOGLE) to a brand key. */
function brandKeyFromType(type?: string): string | undefined {
  const t = (type ?? "").toLowerCase();
  if (!t) return undefined;
  const known = [
    "google",
    "apple",
    "github",
    "azure_ad",
    "gitlab",
    "gitlab_self_hosted",
    "linkedin",
    "discord",
    "slack",
    "aws",
    "aws_cognito",
    "facebook",
    "twitter",
    "oidc",
    "saml",
  ];
  for (const k of known) {
    if (t.includes(k)) return k;
  }
  return undefined;
}

/** Friendly provider name for a catalog entry. */
function nameFromIdp(entry: { name?: string; type?: string }): string {
  const brand = brandKeyFromType(entry.type);
  if (brand) {
    const table: Record<string, string> = {
      google: "Google",
      apple: "Apple",
      github: "GitHub",
      azure_ad: "Microsoft",
      gitlab: "GitLab",
      gitlab_self_hosted: "GitLab",
      linkedin: "LinkedIn",
      discord: "Discord",
      slack: "Slack",
      aws: "AWS",
      aws_cognito: "AWS",
      facebook: "Facebook",
      twitter: "X (Twitter)",
    };
    if (table[brand]) return table[brand];
  }
  return (entry.name ?? "").trim();
}

/** GET /api/me/idps — list linked external identity providers.
 *  Links are enriched with the login IdP catalog (name + type) so the UI can
 *  show the real provider brand even when the admin gave the IdP a custom
 *  name (e.g. a Google IdP literally called "Rightful ID"). */
export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  try {
    const [links, catalog] = await Promise.all([listIdpLinks(user.sub), listLoginIdps().catch(() => [])]);
    const byId = new Map(catalog.map((c) => [c.id, c]));
    const enriched = links.map((l) => {
      const cat = l.idpId ? byId.get(l.idpId) : undefined;
      return {
        ...l,
        idpType: cat?.type,
        idpBrand: brandKeyFromType(cat?.type) ?? brandKeyFromType(l.idpName) ?? brandKeyFromType(l.idpDisplayName),
        idpResolvedName: cat ? nameFromIdp(cat) : (l.idpDisplayName || l.idpName || ""),
      };
    });
    return NextResponse.json({ links: enriched });
  } catch (err) {
    console.error("idps GET failed", err);
    return NextResponse.json({ error: "failed_to_load" }, { status: 502 });
  }
}

/** DELETE /api/me/idps — unlink an IdP. Body: {idpId, linkedUserId}. */
export async function DELETE(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  let body: { idpId?: string; linkedUserId?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }
  if (!body.idpId || !body.linkedUserId) {
    return NextResponse.json({ error: "idp_id_and_linked_user_id_required" }, { status: 400 });
  }
  try {
    await removeIdpLink(user.sub, body.idpId, body.linkedUserId);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("idps DELETE failed", err);
    return NextResponse.json({ error: "failed" }, { status: 502 });
  }
}