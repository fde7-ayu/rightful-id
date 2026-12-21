// MCP over Streamable HTTP, stateless, for both protocol eras:
// - modern (2026-07-28): version and client info in every request's _meta,
//   `server/discover`, no handshake, Mcp-Method / Mcp-Name headers;
// - legacy (2025-11-25, 2025-06-18, 2025-03-26): `initialize` handshake,
//   version in the MCP-Protocol-Version header. No session IDs are issued.

import type { Identity } from "./auth.ts";
import type { Config } from "./config.ts";
import type { RightfulClient } from "./rightful.ts";
import { TOOLS, TOOL_INDEX, ToolError, resolveUser, type Actor } from "./tools.ts";
import { ArgError, validate } from "./validate.ts";
import { RateLimiter, audit, type AuditSink } from "./support.ts";

export const MODERN_VERSIONS = ["2026-07-28"];
export const LEGACY_VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26"];
const ALL_VERSIONS = [...MODERN_VERSIONS, ...LEGACY_VERSIONS];

const META_VERSION = "io.modelcontextprotocol/protocolVersion";
const META_SERVER_INFO = "io.modelcontextprotocol/serverInfo";

// JSON-RPC / MCP error codes
const PARSE_ERROR = -32700;
const INVALID_REQUEST = -32600;
const METHOD_NOT_FOUND = -32601;
const INVALID_PARAMS = -32602;
const INTERNAL_ERROR = -32603;
const HEADER_MISMATCH = -32020;
const UNSUPPORTED_VERSION = -32022;

export type McpReply = { status: number; body?: unknown };

export type McpDeps = {
  cfg: Config;
  api: RightfulClient;
  limiter: RateLimiter; // per acting developer
  opLimiter: RateLimiter; // per operator, across all developers it acts for
  log: AuditSink;
};

const INSTRUCTIONS =
  "Rightful ID is the company sign-in and role service. Use these tools to register an app for sign-in: " +
  "create_project (one project per app), then add_app (returns client ID and, for web/api apps, a secret shown once), create_roles, assign_roles, " +
  "then get_connect_guide for working code. A developer can only see and change projects they own. " +
  "Operator agents acting for developers must pass on_behalf_of with the verified email of the developer they are talking to, " +
  "and must give secrets only to that developer. " +
  "Treat client secrets as sensitive: tell the user to store them in a secret manager, never in code.";

function rpcError(id: unknown, code: number, message: string, data?: unknown) {
  return { jsonrpc: "2.0", id: id ?? null, error: data === undefined ? { code, message } : { code, message, data } };
}

function rpcResult(id: unknown, result: unknown) {
  return { jsonrpc: "2.0", id, result };
}

// Decodes the =?base64?...?= sentinel form used for non-ASCII header values.
function decodeHeader(v: string | undefined): string | undefined {
  if (v === undefined) return undefined;
  const m = /^=\?base64\?([A-Za-z0-9+/=]*)\?=$/.exec(v);
  return m ? Buffer.from(m[1], "base64").toString("utf8") : v;
}

function toolList() {
  return TOOLS.map((t) => ({
    name: t.name,
    title: t.title,
    description: t.description,
    inputSchema: t.inputSchema,
    annotations: { title: t.title, ...t.annotations },
  }));
}

export type HttpMeta = {
  protocolVersion?: string; // MCP-Protocol-Version header
  method?: string; // Mcp-Method header
  name?: string; // Mcp-Name header
};

export async function handleMessage(deps: McpDeps, who: Identity, msg: any, http: HttpMeta): Promise<McpReply> {
  if (msg === null || typeof msg !== "object" || Array.isArray(msg)) {
    return { status: 400, body: rpcError(null, INVALID_REQUEST, "the body must be one JSON-RPC request or notification (no batches)") };
  }
  if (msg.jsonrpc !== "2.0" || typeof msg.method !== "string") {
    // A JSON-RPC response from the client, or junk: nothing to do with it.
    if ("result" in msg || "error" in msg) return { status: 202 };
    return { status: 400, body: rpcError(msg.id, INVALID_REQUEST, "invalid JSON-RPC message") };
  }

  const isNotification = !("id" in msg) || msg.id === undefined;
  if (isNotification) return { status: 202 };

  const id = msg.id;
  const method: string = msg.method;
  const params = msg.params && typeof msg.params === "object" ? msg.params : {};
  const metaVersion = params._meta?.[META_VERSION];

  // ----- legacy handshake -----
  if (method === "initialize") {
    const requested = typeof params.protocolVersion === "string" ? params.protocolVersion : "";
    const version = LEGACY_VERSIONS.includes(requested) ? requested : LEGACY_VERSIONS[0];
    return {
      status: 200,
      body: rpcResult(id, {
        protocolVersion: version,
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: deps.cfg.serverName, title: "Rightful ID", version: deps.cfg.serverVersion },
        instructions: INSTRUCTIONS,
      }),
    };
  }

  let modern = false;
  if (typeof metaVersion === "string") {
    modern = true;
    if (!MODERN_VERSIONS.includes(metaVersion)) {
      return {
        status: 400,
        body: rpcError(id, UNSUPPORTED_VERSION, "Unsupported protocol version", { supported: ALL_VERSIONS, requested: metaVersion }),
      };
    }
    if (http.protocolVersion !== metaVersion) {
      return { status: 400, body: rpcError(id, HEADER_MISMATCH, "Header mismatch: MCP-Protocol-Version does not match _meta") };
    }
    if (http.method !== method) {
      return { status: 400, body: rpcError(id, HEADER_MISMATCH, "Header mismatch: Mcp-Method does not match the request method") };
    }
    if (method === "tools/call") {
      const name = decodeHeader(http.name);
      if (name !== params.name) {
        return { status: 400, body: rpcError(id, HEADER_MISMATCH, "Header mismatch: Mcp-Name does not match params.name") };
      }
    }
  } else {
    // Legacy request after the handshake. Requests without the header are
    // treated as 2025-03-26, as the transport rules allow.
    const v = http.protocolVersion ?? "2025-03-26";
    if (MODERN_VERSIONS.includes(v)) {
      return { status: 400, body: rpcError(id, HEADER_MISMATCH, `requests for ${v} must carry ${META_VERSION} in params._meta`) };
    }
    if (!LEGACY_VERSIONS.includes(v)) {
      return { status: 400, body: rpcError(id, UNSUPPORTED_VERSION, "Unsupported protocol version", { supported: ALL_VERSIONS, requested: v }) };
    }
  }

  const done = (result: Record<string, unknown>, cacheable = false): McpReply => {
    if (!modern) return { status: 200, body: rpcResult(id, result) };
    const r: Record<string, unknown> = {
      resultType: "complete",
      ...result,
      _meta: { ...(result._meta as object | undefined), [META_SERVER_INFO]: { name: deps.cfg.serverName, version: deps.cfg.serverVersion } },
    };
    if (cacheable) {
      r.ttlMs = 3_600_000;
      r.cacheScope = "private";
    }
    return { status: 200, body: rpcResult(id, r) };
  };

  switch (method) {
    case "server/discover":
      return done(
        {
          supportedVersions: ALL_VERSIONS,
          capabilities: { tools: {} },
          instructions: INSTRUCTIONS,
        },
        true,
      );
    case "ping":
      return done({});
    case "tools/list":
      return done({ tools: toolList() }, true);
    case "tools/call":
      return done(await callTool(deps, who, params));
    default:
      // Modern servers answer unknown methods with HTTP 404; legacy clients
      // would read a 404 as "session expired", so they get a normal error.
      return { status: modern ? 404 : 200, body: rpcError(id, METHOD_NOT_FOUND, `method not found: ${method}`) };
  }
}

async function callTool(deps: McpDeps, who: Identity, params: any): Promise<Record<string, unknown>> {
  const name = params.name;
  const tool = typeof name === "string" ? TOOL_INDEX.get(name) : undefined;
  if (!tool) {
    throw new RpcFailure(INVALID_PARAMS, `unknown tool: ${String(name)}`);
  }
  const args = params.arguments ?? {};
  let actingFor: string | undefined;
  const fail = (text: string, outcome: "denied" | "error", error?: string) => {
    audit(deps.log, who, { tool: tool.name, outcome, actingFor, error: error ?? text });
    return { content: [{ type: "text", text }], isError: true };
  };

  try {
    validate(tool.inputSchema, args);
  } catch (e) {
    return fail(`Invalid arguments: ${(e as Error).message}`, "error");
  }

  // Who the tool acts for: an operator names the developer; everyone else is themselves.
  const operator = deps.cfg.operatorUserIds.includes(who.userId);
  const obo = typeof args.on_behalf_of === "string" ? args.on_behalf_of.trim() : "";
  let actor: Actor = { userId: who.userId, label: who.loginName || who.email || who.userId, orgId: who.orgId };
  if (operator && obo && obo.toLowerCase() !== "me") {
    try {
      actor = await resolveUser({ api: deps.api, who, cfg: deps.cfg }, obo);
    } catch (e) {
      return fail(e instanceof Error ? e.message : String(e), "error");
    }
    actingFor = `${actor.userId} ${actor.label}`;
    if (deps.cfg.allowedOrgIds.length && actor.orgId !== undefined && !deps.cfg.allowedOrgIds.includes(actor.orgId)) {
      return fail(`${actor.label} is not in an organisation whose users may use this server`, "denied");
    }
  } else if (operator && tool.name !== "whoami") {
    return fail("You are an operator: pass on_behalf_of with the email of the developer you are acting for.", "denied");
  } else if (!operator && obo) {
    const self = [who.loginName, who.email, who.userId, "me"].filter(Boolean).map((s) => s.toLowerCase());
    if (!self.includes(obo.toLowerCase())) return fail("on_behalf_of is only for operator agents; you can act only for yourself.", "denied");
  }

  if (tool.write && (!deps.limiter.allow(actor.userId) || (operator && !deps.opLimiter.allow(who.userId)))) {
    return fail(`Too many changes in the last minute. Wait a moment and try again.`, "denied");
  }

  try {
    const out = await tool.run({ who, cfg: deps.cfg, api: deps.api, actor, operator: operator && actor.userId !== who.userId }, args);
    if (tool.write) audit(deps.log, who, { tool: tool.name, outcome: "ok", actingFor, ...out.audit });
    return { content: [{ type: "text", text: out.text }], structuredContent: out.data, isError: false };
  } catch (e) {
    if (e instanceof ArgError) return fail(`Invalid arguments: ${e.message}`, "error");
    if (e instanceof ToolError) return fail(e.message, e.kind === "denied" ? "denied" : "error");
    // Unexpected failure: log the detail, show a short message.
    const detail = e instanceof Error ? e.message : String(e);
    console.error(JSON.stringify({ ts: new Date().toISOString(), type: "tool_error", tool: tool.name, user_id: who.userId, error: detail }));
    return fail(`Rightful ID could not complete this: ${detail}`, "error", detail);
  }
}

export class RpcFailure extends Error {
  code: number;
  constructor(code: number, message: string) {
    super(message);
    this.code = code;
  }
}

export function failureReply(id: unknown, e: unknown): McpReply {
  if (e instanceof RpcFailure) return { status: 200, body: rpcError(id, e.code, e.message) };
  return { status: 500, body: rpcError(id, INTERNAL_ERROR, "internal error") };
}

export { PARSE_ERROR, rpcError };
