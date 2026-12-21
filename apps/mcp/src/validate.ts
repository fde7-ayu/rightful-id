// A small JSON Schema subset validator for tool arguments, and the redirect URI rules.

export type Schema = {
  type?: "object" | "string" | "array" | "boolean" | "integer";
  description?: string;
  properties?: Record<string, Schema>;
  required?: string[];
  additionalProperties?: boolean;
  enum?: string[];
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  items?: Schema;
  minItems?: number;
  maxItems?: number;
  minimum?: number;
  maximum?: number;
  default?: unknown;
};

export class ArgError extends Error {}

export function validate(schema: Schema, value: unknown, path = "arguments"): void {
  switch (schema.type) {
    case "object": {
      if (value === null || typeof value !== "object" || Array.isArray(value)) throw new ArgError(`${path} must be an object`);
      const obj = value as Record<string, unknown>;
      for (const r of schema.required ?? []) {
        if (obj[r] === undefined || obj[r] === null) throw new ArgError(`${path}.${r} is required`);
      }
      for (const [k, v] of Object.entries(obj)) {
        const sub = schema.properties?.[k];
        if (!sub) {
          if (schema.additionalProperties === false) throw new ArgError(`${path}.${k} is not a known argument`);
          continue;
        }
        if (v === undefined || v === null) continue;
        validate(sub, v, `${path}.${k}`);
      }
      return;
    }
    case "string": {
      if (typeof value !== "string") throw new ArgError(`${path} must be a string`);
      if (schema.minLength !== undefined && value.length < schema.minLength) throw new ArgError(`${path} is too short`);
      if (schema.maxLength !== undefined && value.length > schema.maxLength) throw new ArgError(`${path} is too long`);
      if (schema.enum && !schema.enum.includes(value)) throw new ArgError(`${path} must be one of: ${schema.enum.join(", ")}`);
      if (schema.pattern && !new RegExp(schema.pattern, "u").test(value)) throw new ArgError(`${path} has an invalid format`);
      return;
    }
    case "array": {
      if (!Array.isArray(value)) throw new ArgError(`${path} must be a list`);
      if (schema.minItems !== undefined && value.length < schema.minItems) throw new ArgError(`${path} needs at least ${schema.minItems} item(s)`);
      if (schema.maxItems !== undefined && value.length > schema.maxItems) throw new ArgError(`${path} has too many items (max ${schema.maxItems})`);
      if (schema.items) value.forEach((v, i) => validate(schema.items as Schema, v, `${path}[${i}]`));
      return;
    }
    case "boolean":
      if (typeof value !== "boolean") throw new ArgError(`${path} must be true or false`);
      return;
    case "integer":
      if (typeof value !== "number" || !Number.isInteger(value)) throw new ArgError(`${path} must be a whole number`);
      if (schema.minimum !== undefined && value < schema.minimum) throw new ArgError(`${path} must be at least ${schema.minimum}`);
      if (schema.maximum !== undefined && value > schema.maximum) throw new ArgError(`${path} must be at most ${schema.maximum}`);
      return;
    default:
      return;
  }
}

export type AppType = "web" | "spa" | "native" | "api";

const LOOPBACK = new Set(["localhost", "127.0.0.1", "[::1]"]);
const BLOCKED_SCHEMES = new Set(["javascript:", "data:", "file:", "vbscript:", "about:", "blob:"]);

// Checks one redirect URI. Returns true when it needs development mode
// (plain http on a loopback address).
export function checkRedirectUri(raw: string, appType: AppType, devMode: boolean): boolean {
  if (raw.length > 500) throw new ArgError(`redirect URI is too long: ${raw.slice(0, 60)}...`);
  if (/[\s*]/.test(raw)) throw new ArgError(`redirect URI must not contain spaces or wildcards: ${raw}`);
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    throw new ArgError(`not a valid URI: ${raw}`);
  }
  if (u.hash) throw new ArgError(`redirect URI must not contain a fragment (#): ${raw}`);
  if (u.username || u.password) throw new ArgError(`redirect URI must not contain a user name or password: ${raw}`);
  if (BLOCKED_SCHEMES.has(u.protocol)) throw new ArgError(`scheme ${u.protocol} is not allowed: ${raw}`);

  if (u.protocol === "https:") return false;
  if (u.protocol === "http:") {
    if (!LOOPBACK.has(u.hostname)) {
      throw new ArgError(`plain http is only allowed for localhost / 127.0.0.1: ${raw}`);
    }
    if (!devMode && appType !== "native") {
      throw new ArgError(`http://localhost redirect URIs need development_mode: true (${raw})`);
    }
    return appType !== "native";
  }
  // Custom schemes (com.example.app:/callback) are for native apps only.
  if (appType !== "native") throw new ArgError(`only https redirect URIs are allowed for ${appType} apps: ${raw}`);
  if (!/^[a-z][a-z0-9+.-]*:$/.test(u.protocol) || !u.protocol.includes(".")) {
    throw new ArgError(`native app custom schemes must be reverse-domain style, e.g. com.company.app:/callback (${raw})`);
  }
  return false;
}

export function checkRedirectUris(uris: string[], appType: AppType, devMode: boolean): void {
  const seen = new Set<string>();
  for (const u of uris) {
    if (seen.has(u)) throw new ArgError(`redirect URI listed twice: ${u}`);
    seen.add(u);
    checkRedirectUri(u, appType, devMode);
  }
}
