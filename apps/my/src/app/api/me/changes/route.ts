import { guard, json, upstreamError } from "@/lib/api";
import { listUserChanges } from "@/lib/zitadel";

export const dynamic = "force-dynamic";

/** GET /api/me/changes — account activity history (user changes). */
export async function GET(request: Request) {
  const g = await guard(request);
  if (g.response) return g.response;
  const url = new URL(request.url);
  const n = Number(url.searchParams.get("limit") ?? 25);
  const limit = Number.isFinite(n) ? Math.min(Math.max(Math.trunc(n), 1), 100) : 25;
  try {
    const changes = await listUserChanges(g.user, limit);
    return json({ changes });
  } catch (err) {
    return upstreamError("changes GET", err, "failed_to_load");
  }
}
