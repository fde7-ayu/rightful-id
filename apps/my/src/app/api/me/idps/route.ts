import { guard, json, readJson, upstreamError } from "@/lib/api";
import { listIdpLinks, removeIdpLink } from "@/lib/zitadel";
import { listLoginIdps } from "@/lib/zitadel-admin";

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
 *  name (e.g. a Google IdP literally called "Rightful ID"). The catalog is
 *  optional: without it the link's own name is shown. */
export async function GET(request: Request) {
  const g = await guard(request);
  if (g.response) return g.response;
  try {
    const [links, catalog] = await Promise.all([
      listIdpLinks(g.user),
      listLoginIdps().catch(() => []),
    ]);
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
    return json({ links: enriched });
  } catch (err) {
    return upstreamError("idps GET", err, "failed_to_load");
  }
}

/** DELETE /api/me/idps — unlink one of the user's own IdPs.
 *  Body: {idpId, linkedUserId}. Needs a recent sign-in. */
export async function DELETE(request: Request) {
  const g = await guard(request, { recentAuth: true });
  if (g.response) return g.response;
  const body = await readJson<{ idpId: string; linkedUserId: string }>(request);
  const idpId = typeof body?.idpId === "string" ? body.idpId : "";
  const linkedUserId = typeof body?.linkedUserId === "string" ? body.linkedUserId : "";
  if (!idpId || !linkedUserId) return json({ error: "idp_id_and_linked_user_id_required" }, 400);
  try {
    await removeIdpLink(g.user, idpId, linkedUserId);
    return json({ ok: true });
  } catch (err) {
    return upstreamError("idps DELETE", err);
  }
}
