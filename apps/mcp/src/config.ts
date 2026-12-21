// Configuration, read once from environment variables. See .env.example.

export type ServiceKey = {
  type?: string;
  keyId: string;
  key: string; // PEM private key
  userId: string;
};

export type Config = {
  host: string;
  port: number;
  // Public base URL of this server, without a trailing slash, e.g. https://<service>.up.railway.app
  publicUrl: string;
  // The MCP endpoint (OAuth protected resource identifier): publicUrl + "/mcp"
  resource: string;
  // Rightful ID issuer, e.g. https://id.rightfulstack.com
  issuer: string;
  // Base URL for API calls (defaults to the issuer)
  apiUrl: string;
  // Project that represents this MCP server in Rightful ID (token audience)
  mcpProjectId: string;
  // API app of that project, used to call the introspection endpoint
  introspectClientId: string;
  introspectClientSecret: string;
  // The one existing project that holds every developer space and app
  // (e.g. "Asset Stack" in the Rightful Labs organisation). The service
  // account only needs PROJECT_OWNER on this project.
  appProjectId: string;
  // Users who may act for other developers (on_behalf_of), e.g. Ayu's agent
  operatorUserIds: string[];
  // Service account credentials: a JSON key (preferred) or a personal access token
  serviceKey?: ServiceKey;
  servicePat?: string;
  // Users of these organisations may use the server (empty = any organisation)
  allowedOrgIds: string[];
  // If set, users also need this role on the MCP project
  requiredRole?: string;
  // Browser origins allowed to call /mcp (requests without Origin are allowed)
  allowedOrigins: string[];
  maxSpacesPerUser: number;
  writesPerMinute: number;
  serverName: string;
  serverVersion: string;
};

function trimSlash(s: string): string {
  return s.replace(/\/+$/, "");
}

function list(v: string | undefined): string[] {
  return (v ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

function num(v: string | undefined, def: number): number {
  if (v === undefined || v === "") return def;
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0) throw new Error(`not a valid number: ${v}`);
  return Math.floor(n);
}

function parseServiceKey(raw: string): ServiceKey {
  let text = raw.trim();
  if (!text.startsWith("{")) {
    // Allow the JSON key file to be given base64-encoded (easier in env vars).
    text = Buffer.from(text, "base64").toString("utf8");
  }
  const k = JSON.parse(text) as Record<string, unknown>;
  const keyId = String(k.keyId ?? "");
  const key = String(k.key ?? "");
  const userId = String(k.userId ?? "");
  if (!keyId || !key || !userId) {
    throw new Error("RIGHTFUL_SERVICE_KEY must be the service account's JSON key (keyId, key, userId)");
  }
  return { type: String(k.type ?? ""), keyId, key, userId };
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const missing: string[] = [];
  const req = (name: string): string => {
    const v = env[name];
    if (!v) {
      missing.push(name);
      return "";
    }
    return v;
  };

  const publicUrl = trimSlash(req("MCP_PUBLIC_URL"));
  const issuer = trimSlash(req("RIGHTFUL_ISSUER"));
  const cfg: Config = {
    host: env.HOST ?? "0.0.0.0",
    port: num(env.PORT, 8080),
    publicUrl,
    resource: `${publicUrl}/mcp`,
    issuer,
    apiUrl: trimSlash(env.RIGHTFUL_API_URL || issuer),
    mcpProjectId: req("MCP_PROJECT_ID"),
    introspectClientId: req("MCP_INTROSPECT_CLIENT_ID"),
    introspectClientSecret: req("MCP_INTROSPECT_CLIENT_SECRET"),
    appProjectId: req("APP_PROJECT_ID"),
    operatorUserIds: list(env.OPERATOR_USER_IDS),
    allowedOrgIds: list(env.ALLOWED_ORG_IDS),
    requiredRole: env.REQUIRED_ROLE || undefined,
    allowedOrigins: list(env.ALLOWED_ORIGINS),
    maxSpacesPerUser: num(env.MAX_SPACES_PER_USER, 20),
    writesPerMinute: num(env.WRITES_PER_MINUTE, 30),
    serverName: "rightful-id-mcp",
    serverVersion: "0.1.0",
  };

  if (env.RIGHTFUL_SERVICE_KEY) {
    cfg.serviceKey = parseServiceKey(env.RIGHTFUL_SERVICE_KEY);
  } else if (env.RIGHTFUL_SERVICE_PAT) {
    cfg.servicePat = env.RIGHTFUL_SERVICE_PAT;
  } else {
    missing.push("RIGHTFUL_SERVICE_KEY (or RIGHTFUL_SERVICE_PAT)");
  }

  if (missing.length > 0) {
    throw new Error(`missing configuration: ${missing.join(", ")}`);
  }
  if (cfg.appProjectId === cfg.mcpProjectId) {
    // Tokens of every app in APP_PROJECT_ID carry that project as audience;
    // they must never be accepted as MCP sign-ins.
    throw new Error("MCP_PROJECT_ID must be a different project from APP_PROJECT_ID");
  }
  for (const [name, url] of [["MCP_PUBLIC_URL", cfg.publicUrl], ["RIGHTFUL_ISSUER", cfg.issuer], ["RIGHTFUL_API_URL", cfg.apiUrl]] as const) {
    const u = new URL(url);
    const local = u.hostname === "localhost" || u.hostname === "127.0.0.1";
    if (u.protocol !== "https:" && !local) {
      throw new Error(`${name} must use https`);
    }
  }
  return cfg;
}
