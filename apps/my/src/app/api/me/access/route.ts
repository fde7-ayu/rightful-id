import { guard, json, upstreamError } from "@/lib/api";
import { getUserAccess } from "@/lib/zitadel";

export const dynamic = "force-dynamic";

/** GET /api/me/access — organizations, projects and roles of the signed-in
 *  user, read with the user's own token from the ZITADEL auth API. */
export async function GET(request: Request) {
  const g = await guard(request);
  if (g.response) return g.response;
  try {
    return json(await getUserAccess(g.user));
  } catch (err) {
    return upstreamError("access GET", err, "failed_to_load");
  }
}
