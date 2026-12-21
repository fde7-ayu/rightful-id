// Client for the Rightful ID APIs, acting as the MCP service account.
//
// v2 services are called with the Connect protocol (JSON over HTTPS POST to
// /<package>.<Service>/<Method>). One v1 call is used to find a user by login
// name across organisations.

import { createSign } from "node:crypto";
import type { Config } from "./config.ts";

export class RightfulError extends Error {
  code: string;
  status: number;
  constructor(code: string, message: string, status: number) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

function b64url(input: Buffer | string): string {
  return Buffer.from(input).toString("base64url");
}

type FetchFn = typeof fetch;

export class RightfulClient {
  private cfg: Config;
  private fetchFn: FetchFn;
  private token?: { value: string; expiresAt: number };
  private tokenPromise?: Promise<string>;

  constructor(cfg: Config, fetchFn: FetchFn = fetch) {
    this.cfg = cfg;
    this.fetchFn = fetchFn;
  }

  // Access token of the service account, cached until one minute before expiry.
  async serviceToken(): Promise<string> {
    if (this.cfg.servicePat) return this.cfg.servicePat;
    if (this.token && this.token.expiresAt - 60_000 > Date.now()) return this.token.value;
    if (!this.tokenPromise) {
      this.tokenPromise = this.fetchServiceToken().finally(() => {
        this.tokenPromise = undefined;
      });
    }
    return this.tokenPromise;
  }

  private async fetchServiceToken(): Promise<string> {
    const key = this.cfg.serviceKey;
    if (!key) throw new Error("no service account credentials configured");
    const now = Math.floor(Date.now() / 1000);
    const header = { alg: "RS256", typ: "JWT", kid: key.keyId };
    const claims = { iss: key.userId, sub: key.userId, aud: this.cfg.issuer, iat: now, exp: now + 300 };
    const unsigned = `${b64url(JSON.stringify(header))}.${b64url(JSON.stringify(claims))}`;
    const signer = createSign("RSA-SHA256");
    signer.update(unsigned);
    const assertion = `${unsigned}.${b64url(signer.sign(key.key))}`;

    const body = new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      scope: "openid urn:zitadel:iam:org:project:id:zitadel:aud",
      assertion,
    });
    const res = await this.fetchFn(`${this.cfg.issuer}/oauth/v2/token`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
      body,
      signal: AbortSignal.timeout(15_000),
    });
    const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok || typeof json.access_token !== "string") {
      throw new RightfulError("service_auth_failed", `service account sign-in failed (${res.status})`, res.status);
    }
    const expiresIn = typeof json.expires_in === "number" ? json.expires_in : 3600;
    this.token = { value: json.access_token, expiresAt: Date.now() + expiresIn * 1000 };
    return this.token.value;
  }

  // Calls a v2 Connect method. `service` is e.g. "zitadel.project.v2.ProjectService".
  async call<T = Record<string, any>>(service: string, method: string, body: unknown): Promise<T> {
    const token = await this.serviceToken();
    const res = await this.fetchFn(`${this.cfg.apiUrl}/${service}/${method}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Accept: "application/json",
        "Connect-Protocol-Version": "1",
      },
      body: JSON.stringify(body ?? {}),
      signal: AbortSignal.timeout(20_000),
    });
    const text = await res.text();
    let json: any = {};
    if (text) {
      try {
        json = JSON.parse(text);
      } catch {
        json = {};
      }
    }
    if (!res.ok) {
      const code = typeof json.code === "string" ? json.code : `http_${res.status}`;
      const message = typeof json.message === "string" ? json.message : `request failed (${res.status})`;
      throw new RightfulError(code, message, res.status);
    }
    return json as T;
  }

  // Finds a user in any organisation by login name (often the email address).
  // Returns undefined when no user has that login name.
  async findUserByLoginName(loginName: string, orgId?: string): Promise<{ id: string; loginName: string; displayName: string; orgId: string } | undefined> {
    const token = await this.serviceToken();
    const url = new URL(`${this.cfg.apiUrl}/management/v1/global/users/_by_login_name`);
    url.searchParams.set("loginName", loginName);
    const res = await this.fetchFn(url, {
      method: "GET",
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json", ...(orgId ? { "x-zitadel-orgid": orgId } : {}) },
      signal: AbortSignal.timeout(15_000),
    });
    if (res.status === 404) return undefined;
    const json = (await res.json().catch(() => ({}))) as any;
    if (!res.ok) {
      if (json?.code === 5 || /not ?found/i.test(String(json?.message ?? ""))) return undefined;
      throw new RightfulError(`http_${res.status}`, String(json?.message ?? "user lookup failed"), res.status);
    }
    const u = json?.user;
    if (!u?.id) return undefined;
    const displayName = u.human?.profile?.displayName || u.machine?.name || u.userName || "";
    return {
      id: String(u.id),
      loginName: String(u.preferredLoginName ?? u.userName ?? loginName),
      displayName: String(displayName),
      orgId: String(u.details?.resourceOwner ?? ""),
    };
  }
}

export const SVC = {
  project: "zitadel.project.v2.ProjectService",
  app: "zitadel.application.v2.ApplicationService",
  authz: "zitadel.authorization.v2.AuthorizationService",
  admins: "zitadel.internal_permission.v2.InternalPermissionService",
} as const;
