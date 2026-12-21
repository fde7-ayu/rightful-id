// Audit log and per-user rate limit.

import type { Identity } from "./auth.ts";

export type AuditEntry = {
  tool: string;
  outcome: "ok" | "denied" | "error";
  projectId?: string;
  actingFor?: string; // operator mode: the developer the operator acted for
  appId?: string;
  target?: string; // user acted on (id or login name), role keys, etc.
  detail?: string;
  error?: string;
};

export type AuditSink = (line: string) => void;

// One JSON line per tool call. Never pass secrets or tokens in here.
export function audit(sink: AuditSink, who: Identity, e: AuditEntry): void {
  sink(
    JSON.stringify({
      ts: new Date().toISOString(),
      type: "audit",
      user_id: who.userId,
      login: who.loginName || who.email,
      org_id: who.orgId,
      client_id: who.clientId,
      ...e,
    }),
  );
}

// Sliding one-minute window per user, for tools that change something.
export class RateLimiter {
  private perMinute: number;
  private hits = new Map<string, number[]>();

  constructor(perMinute: number) {
    this.perMinute = perMinute;
  }

  allow(userId: string, now = Date.now()): boolean {
    if (this.perMinute <= 0) return true;
    const from = now - 60_000;
    const list = (this.hits.get(userId) ?? []).filter((t) => t > from);
    if (list.length >= this.perMinute) {
      this.hits.set(userId, list);
      return false;
    }
    list.push(now);
    this.hits.set(userId, list);
    if (this.hits.size > 10_000) {
      for (const [k, v] of this.hits) if (!v.some((t) => t > from)) this.hits.delete(k);
    }
    return true;
  }
}
