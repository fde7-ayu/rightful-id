// Checks the bearer token of each MCP request with Rightful ID's introspection
// endpoint. Introspection only answers `active: true` when the token's audience
// contains the MCP project, so tokens issued for other apps are refused.

import { createHash } from "node:crypto";
import type { Config } from "./config.ts";
import type { RightfulClient } from "./rightful.ts";

export type Identity = {
  userId: string;
  email: string;
  name: string;
  loginName: string;
  orgId: string;
  clientId: string;
  roles: string[];
};

export class AuthError extends Error {
  status: number; // 401 = no or bad token, 403 = signed in but not allowed
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const CACHE_MS = 60_000;
const MAX_CACHE = 5_000;

type FetchFn = typeof fetch;

export class TokenVerifier {
  private cfg: Config;
  private client: RightfulClient;
  private fetchFn: FetchFn;
  private cache = new Map<string, { identity: Identity; until: number }>();
  private orgCache = new Map<string, { orgId: string; until: number }>();

  constructor(cfg: Config, client: RightfulClient, fetchFn: FetchFn = fetch) {
    this.cfg = cfg;
    this.client = client;
    this.fetchFn = fetchFn;
  }

  // The scopes MCP clients must request. The last two add this server to the
  // token's audience and put the user's organisation in the token.
  scopes(): string[] {
    return [
      "openid",
      "profile",
      "email",
      "offline_access",
      "urn:zitadel:iam:user:resourceowner",
      `urn:zitadel:iam:org:project:id:${this.cfg.mcpProjectId}:aud`,
    ];
  }

  async verify(token: string): Promise<Identity> {
    if (!token || token.length > 8192) throw new AuthError(401, "missing or invalid token");
    const key = createHash("sha256").update(token).digest("hex");
    const now = Date.now();
    const hit = this.cache.get(key);
    if (hit && hit.until > now) return this.check(hit.identity);

    const basic = Buffer.from(
      `${encodeURIComponent(this.cfg.introspectClientId)}:${encodeURIComponent(this.cfg.introspectClientSecret)}`,
    ).toString("base64");
    const res = await this.fetchFn(`${this.cfg.issuer}/oauth/v2/introspect`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${basic}`,
        "Content-Type": "application/x-www-form-urlencoded",
        Accept: "application/json",
      },
      body: new URLSearchParams({ token, token_type_hint: "access_token" }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new Error(`introspection failed (${res.status})`);
    const c = (await res.json()) as Record<string, any>;
    if (c.active !== true) throw new AuthError(401, "token is not active");
    if (typeof c.iss === "string" && c.iss.replace(/\/+$/, "") !== this.cfg.issuer) {
      throw new AuthError(401, "token from another issuer");
    }
    const aud: string[] = Array.isArray(c.aud) ? c.aud : typeof c.aud === "string" ? [c.aud] : [];
    if (!aud.includes(this.cfg.mcpProjectId)) throw new AuthError(401, "token not issued for this server");
    if (typeof c.sub !== "string" || !c.sub) throw new AuthError(401, "token has no subject");

    const loginName = String(c.preferred_username ?? c.username ?? "");
    let orgId = String(c["urn:zitadel:iam:user:resourceowner:id"] ?? "");
    if (!orgId && loginName) orgId = await this.orgOf(loginName);

    const identity: Identity = {
      userId: c.sub,
      email: String(c.email ?? ""),
      name: String(c.name ?? loginName),
      loginName,
      orgId,
      clientId: String(c.client_id ?? ""),
      roles: rolesFrom(c, this.cfg.mcpProjectId),
    };

    const exp = typeof c.exp === "number" ? c.exp * 1000 : now + CACHE_MS;
    if (this.cache.size >= MAX_CACHE) this.prune(now);
    this.cache.set(key, { identity, until: Math.min(now + CACHE_MS, exp) });
    return this.check(identity);
  }

  private async orgOf(loginName: string): Promise<string> {
    const hit = this.orgCache.get(loginName);
    if (hit && hit.until > Date.now()) return hit.orgId;
    const u = await this.client.findUserByLoginName(loginName);
    const orgId = u?.orgId ?? "";
    this.orgCache.set(loginName, { orgId, until: Date.now() + 10 * 60_000 });
    return orgId;
  }

  private check(id: Identity): Identity {
    if (this.cfg.allowedOrgIds.length > 0 && !this.cfg.allowedOrgIds.includes(id.orgId)) {
      throw new AuthError(403, "your account's organisation may not use this server");
    }
    if (this.cfg.requiredRole && !id.roles.includes(this.cfg.requiredRole)) {
      throw new AuthError(403, `you need the "${this.cfg.requiredRole}" role on the Rightful ID MCP project`);
    }
    return id;
  }

  private prune(now: number): void {
    for (const [k, v] of this.cache) if (v.until <= now) this.cache.delete(k);
    if (this.cache.size >= MAX_CACHE) this.cache.clear();
  }
}

function rolesFrom(c: Record<string, any>, projectId: string): string[] {
  const out = new Set<string>();
  for (const claim of [`urn:zitadel:iam:org:project:${projectId}:roles`, "urn:zitadel:iam:org:project:roles"]) {
    const v = c[claim];
    if (v && typeof v === "object") for (const k of Object.keys(v)) out.add(k);
  }
  return [...out];
}
