// HTTP entry point: OAuth protected resource metadata, health check, and the
// MCP endpoint (POST /mcp). Run with: node src/server.ts (Node 22.18+ / 24).

import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { loadConfig, type Config } from "./config.ts";
import { RightfulClient } from "./rightful.ts";
import { AuthError, TokenVerifier } from "./auth.ts";
import { PARSE_ERROR, failureReply, handleMessage, rpcError, type McpDeps } from "./mcp.ts";
import { RateLimiter } from "./support.ts";

const MAX_BODY = 1024 * 1024;

export type App = { handle: (req: IncomingMessage, res: ServerResponse) => void; verifier: TokenVerifier };

function send(res: ServerResponse, status: number, body?: unknown, headers: Record<string, string> = {}): void {
  const h: Record<string, string> = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", ...headers };
  if (body === undefined) {
    res.writeHead(status, h);
    res.end();
    return;
  }
  const text = JSON.stringify(body);
  res.writeHead(status, { ...h, "Content-Type": "application/json" });
  res.end(text);
}

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    req.on("data", (c: Buffer) => {
      size += c.length;
      if (size > MAX_BODY) {
        reject(new Error("too_large"));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

function header(req: IncomingMessage, name: string): string | undefined {
  const v = req.headers[name.toLowerCase()];
  return Array.isArray(v) ? v[0] : v;
}

export function createApp(cfg: Config, deps?: { api?: RightfulClient; verifier?: TokenVerifier; log?: (line: string) => void }): App {
  const api = deps?.api ?? new RightfulClient(cfg);
  const verifier = deps?.verifier ?? new TokenVerifier(cfg, api);
  const mcp: McpDeps = {
    cfg,
    api,
    limiter: new RateLimiter(cfg.writesPerMinute),
    opLimiter: new RateLimiter(cfg.writesPerMinute * 10),
    log: deps?.log ?? ((line) => console.log(line)),
  };
  const prmPath = "/.well-known/oauth-protected-resource";
  const prmUrl = `${cfg.publicUrl}${prmPath}/mcp`;
  const scope = verifier.scopes().join(" ");
  const challenge = (extra = "") =>
    `Bearer resource_metadata="${prmUrl}", scope="${scope}"${extra ? `, ${extra}` : ""}`;

  const metadata = {
    resource: cfg.resource,
    authorization_servers: [cfg.issuer],
    scopes_supported: verifier.scopes(),
    bearer_methods_supported: ["header"],
    resource_name: "Rightful ID MCP",
    resource_documentation: `${cfg.publicUrl}/`,
  };

  async function mcpPost(req: IncomingMessage, res: ServerResponse): Promise<void> {
    const origin = header(req, "origin");
    if (origin && !cfg.allowedOrigins.includes(origin)) {
      send(res, 403, rpcError(null, -32600, "origin not allowed"));
      return;
    }
    const ctype = (header(req, "content-type") ?? "").split(";")[0].trim().toLowerCase();
    if (ctype !== "application/json") {
      send(res, 415, rpcError(null, -32600, "Content-Type must be application/json"));
      return;
    }

    // Authenticate before reading the body, so anonymous callers can't make us parse much.
    const auth = header(req, "authorization") ?? "";
    const m = /^Bearer\s+([A-Za-z0-9\-._~+/]+=*)$/i.exec(auth.trim());
    if (!m) {
      send(res, 401, rpcError(null, -32001, "sign in with Rightful ID"), { "WWW-Authenticate": challenge() });
      return;
    }
    let who;
    try {
      who = await verifier.verify(m[1]);
    } catch (e) {
      if (e instanceof AuthError && e.status === 401) {
        send(res, 401, rpcError(null, -32001, e.message), { "WWW-Authenticate": challenge(`error="invalid_token"`) });
      } else if (e instanceof AuthError) {
        send(res, 403, rpcError(null, -32001, e.message));
      } else {
        console.error(JSON.stringify({ ts: new Date().toISOString(), type: "auth_error", error: (e as Error).message }));
        send(res, 503, rpcError(null, -32603, "could not check your sign-in right now; try again shortly"));
      }
      return;
    }

    let raw: string;
    try {
      raw = await readBody(req);
    } catch {
      send(res, 413, rpcError(null, -32600, "request too large"));
      return;
    }
    let msg: any;
    try {
      msg = JSON.parse(raw);
    } catch {
      send(res, 400, rpcError(null, PARSE_ERROR, "invalid JSON"));
      return;
    }

    let reply;
    try {
      reply = await handleMessage(mcp, who, msg, {
        protocolVersion: header(req, "mcp-protocol-version"),
        method: header(req, "mcp-method"),
        name: header(req, "mcp-name"),
      });
    } catch (e) {
      reply = failureReply(msg?.id, e);
      if (reply.status === 500) {
        console.error(JSON.stringify({ ts: new Date().toISOString(), type: "rpc_error", error: (e as Error).message }));
      }
    }
    send(res, reply.status, reply.body);
  }

  function handle(req: IncomingMessage, res: ServerResponse): void {
    const url = new URL(req.url ?? "/", "http://localhost");
    const path = url.pathname.replace(/\/+$/, "") || "/";

    if (path === prmPath || path === `${prmPath}/mcp`) {
      if (req.method !== "GET") return send(res, 405, undefined, { Allow: "GET" });
      return send(res, 200, metadata, { "Cache-Control": "public, max-age=300", "Access-Control-Allow-Origin": "*" });
    }
    if (path === "/ready" || path === "/healthz") {
      return send(res, 200, { ok: true });
    }
    if (path === "/mcp") {
      if (req.method !== "POST") return send(res, 405, undefined, { Allow: "POST" });
      mcpPost(req, res).catch((e) => {
        console.error(JSON.stringify({ ts: new Date().toISOString(), type: "http_error", error: (e as Error).message }));
        if (!res.headersSent) send(res, 500, rpcError(null, -32603, "internal error"));
      });
      return;
    }
    if (path === "/") {
      res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" });
      res.end(
        `Rightful ID MCP server\n\nAdd ${cfg.resource} to your AI agent as a remote (HTTP) MCP server and sign in with Rightful ID.\n` +
          `Example (Claude Code): claude mcp add --transport http rightful-id ${cfg.resource}\n`,
      );
      return;
    }
    send(res, 404, { error: "not found" });
  }

  return { handle, verifier };
}

// Start the server when run directly.
if (import.meta.main ?? process.argv[1]?.endsWith("server.ts")) {
  const cfg = loadConfig();
  const app = createApp(cfg);
  const server = createServer(app.handle);
  server.requestTimeout = 60_000;
  server.headersTimeout = 20_000;
  server.listen(cfg.port, cfg.host, () => {
    console.log(JSON.stringify({ ts: new Date().toISOString(), type: "start", url: cfg.resource, port: cfg.port }));
  });
  const stop = () => server.close(() => process.exit(0));
  process.on("SIGTERM", stop);
  process.on("SIGINT", stop);
}
