import { createHash, createPublicKey, verify as cryptoVerify, type JsonWebKeyInput, type KeyObject } from "node:crypto";
import { config, endpoints } from "./config";
import { randomToken, type OauthState, type SessionUser } from "./session";

/**
 * Hand-rolled OIDC Authorization Code flow against the Rightful ID issuer,
 * with PKCE (S256), state and nonce. The ID token is verified against the
 * issuer's published keys (JWKS) before any claim from it is trusted.
 * Uses plain fetch and node:crypto — no SDK dependencies.
 */

export class OidcError extends Error {}

/** Create the per-round-trip secrets for a new sign-in. */
export function newOauthState(returnTo: string, reauth: boolean): OauthState {
  return { state: randomToken(), nonce: randomToken(), verifier: randomToken(48), returnTo, reauth };
}

function pkceChallenge(verifier: string): string {
  return createHash("sha256").update(verifier).digest("base64url");
}

export function buildAuthorizeUrl(st: OauthState): string {
  const params = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    response_type: "code",
    scope: config.scopes,
    state: st.state,
    nonce: st.nonce,
    code_challenge: pkceChallenge(st.verifier),
    code_challenge_method: "S256",
  });
  if (st.reauth) {
    // Force a fresh authentication at the IdP: the sign-in session there is
    // not reused, and the returned auth_time is checked in the callback.
    params.set("prompt", "login");
    params.set("max_age", "0");
  }
  return `${endpoints.authorize}?${params.toString()}`;
}

interface TokenResponse {
  access_token: string;
  id_token?: string;
  token_type?: string;
  expires_in?: number;
}

async function exchangeCode(code: string, verifier: string): Promise<TokenResponse> {
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    redirect_uri: config.redirectUri,
    client_id: config.clientId,
    code_verifier: verifier,
  });
  if (config.clientSecret) {
    body.set("client_secret", config.clientSecret);
  }
  const res = await fetch(endpoints.token, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
    },
    body: body.toString(),
    cache: "no-store",
  });
  if (!res.ok) {
    // The body can echo request details; log only the status.
    throw new OidcError(`Token exchange failed (${res.status})`);
  }
  const tokens = (await res.json()) as TokenResponse;
  if (!tokens.access_token || (tokens.token_type && tokens.token_type.toLowerCase() !== "bearer")) {
    throw new OidcError("Token response has no bearer access token");
  }
  return tokens;
}

// ---------------------------------------------------------------------------
// ID token verification (JWS compact, RS256 / ES256 / EdDSA)
// ---------------------------------------------------------------------------

type Jwk = JsonWebKeyInput["key"] & {
  kid?: string;
  alg?: string;
  use?: string;
};

let jwksCache: { at: number; keys: Jwk[] } | null = null;
const JWKS_TTL_MS = 10 * 60 * 1000;

async function loadJwks(force = false): Promise<Jwk[]> {
  if (!force && jwksCache && Date.now() - jwksCache.at < JWKS_TTL_MS) return jwksCache.keys;
  const disco = await fetch(endpoints.discovery, { cache: "no-store" });
  if (!disco.ok) throw new OidcError(`Discovery failed (${disco.status})`);
  const meta = (await disco.json()) as { issuer?: string; jwks_uri?: string };
  if (!meta.jwks_uri || meta.issuer?.replace(/\/+$/, "") !== config.issuer) {
    throw new OidcError("Discovery document does not match the configured issuer");
  }
  const res = await fetch(meta.jwks_uri, { cache: "no-store" });
  if (!res.ok) throw new OidcError(`JWKS fetch failed (${res.status})`);
  const body = (await res.json()) as { keys?: Jwk[] };
  jwksCache = { at: Date.now(), keys: body.keys ?? [] };
  return jwksCache.keys;
}

function verifySignature(alg: string, key: KeyObject, data: Buffer, sig: Buffer): boolean {
  switch (alg) {
    case "RS256":
      return cryptoVerify("sha256", data, key, sig);
    case "ES256":
      return cryptoVerify("sha256", data, { key, dsaEncoding: "ieee-p1363" }, sig);
    case "EdDSA":
      return cryptoVerify(null, data, key, sig);
    default:
      throw new OidcError(`Unsupported ID token algorithm: ${alg}`);
  }
}

export interface IdTokenClaims {
  iss: string;
  sub: string;
  aud: string | string[];
  azp?: string;
  exp: number;
  iat: number;
  nonce?: string;
  auth_time?: number;
  name?: string;
  email?: string;
}

export async function verifyIdToken(idToken: string, expectedNonce: string): Promise<IdTokenClaims> {
  const parts = idToken.split(".");
  if (parts.length !== 3) throw new OidcError("Malformed ID token");
  const header = JSON.parse(Buffer.from(parts[0], "base64url").toString("utf8")) as { alg?: string; kid?: string };
  const alg = header.alg ?? "";
  if (!["RS256", "ES256", "EdDSA"].includes(alg)) throw new OidcError(`Unsupported ID token algorithm: ${alg}`);

  const data = Buffer.from(`${parts[0]}.${parts[1]}`, "ascii");
  const sig = Buffer.from(parts[2], "base64url");

  let keys = await loadJwks();
  let jwk = keys.find((k) => k.kid === header.kid);
  if (!jwk) {
    // Key rotation: refresh once.
    keys = await loadJwks(true);
    jwk = keys.find((k) => k.kid === header.kid);
  }
  if (!jwk) throw new OidcError("ID token signed with an unknown key");
  if (!verifySignature(alg, createPublicKey({ key: jwk, format: "jwk" }), data, sig)) {
    throw new OidcError("ID token signature is invalid");
  }

  const claims = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8")) as IdTokenClaims;
  const now = Math.floor(Date.now() / 1000);
  const skew = 60;
  const aud = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (claims.iss?.replace(/\/+$/, "") !== config.issuer) throw new OidcError("ID token issuer mismatch");
  if (!aud.includes(config.clientId)) throw new OidcError("ID token audience mismatch");
  if (aud.length > 1 && claims.azp && claims.azp !== config.clientId) throw new OidcError("ID token azp mismatch");
  if (typeof claims.exp !== "number" || claims.exp + skew < now) throw new OidcError("ID token expired");
  if (typeof claims.iat === "number" && claims.iat - skew > now) throw new OidcError("ID token issued in the future");
  if (!claims.nonce || claims.nonce !== expectedNonce) throw new OidcError("ID token nonce mismatch");
  if (!claims.sub) throw new OidcError("ID token has no subject");
  return claims;
}

// ---------------------------------------------------------------------------
// Userinfo + login completion
// ---------------------------------------------------------------------------

interface UserinfoResponse {
  sub: string;
  name?: string;
  email?: string;
}

async function fetchUserinfo(accessToken: string): Promise<UserinfoResponse> {
  const res = await fetch(endpoints.userinfo, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/json",
    },
    cache: "no-store",
  });
  if (!res.ok) {
    throw new OidcError(`Userinfo request failed (${res.status})`);
  }
  return (await res.json()) as UserinfoResponse;
}

export async function completeLogin(code: string, st: OauthState): Promise<SessionUser> {
  const tokens = await exchangeCode(code, st.verifier);
  if (!tokens.id_token) throw new OidcError("Token response has no ID token");
  const claims = await verifyIdToken(tokens.id_token, st.nonce);
  const userinfo = await fetchUserinfo(tokens.access_token);
  if (userinfo.sub !== claims.sub) throw new OidcError("Userinfo subject does not match the ID token");

  // auth_time says when the user really authenticated at the IdP. For a forced
  // re-authentication (prompt=login) the IdP has just checked the user, so the
  // token's issue time is an acceptable stand-in if auth_time is missing.
  let authTime = typeof claims.auth_time === "number" ? claims.auth_time : undefined;
  if (authTime === undefined && st.reauth && typeof claims.iat === "number") authTime = claims.iat;

  const expiresIn = tokens.expires_in ?? 3600;
  return {
    sub: claims.sub,
    name: userinfo.name ?? claims.name,
    email: userinfo.email ?? claims.email,
    accessToken: tokens.access_token,
    idToken: tokens.id_token,
    expiresAt: Math.floor(Date.now() / 1000) + expiresIn,
    authTime,
  };
}

/**
 * Validate a post-login target: only a path on this portal is accepted
 * (open-redirect protection). Accepts "/account/x" or an absolute URL on the
 * portal's own origin; anything else falls back to /account.
 */
export function safeReturnTo(raw: string | null | undefined): string {
  const fallback = "/account";
  if (!raw) return fallback;
  try {
    const base = config.publicOrigin;
    const parsed = new URL(raw, base);
    if (parsed.origin !== base) return fallback;
    if (!parsed.pathname.startsWith("/") || parsed.pathname.startsWith("//")) return fallback;
    // Never bounce back into the auth endpoints themselves.
    if (/^\/(login|callback|logout)(\/|$)/.test(parsed.pathname)) return fallback;
    return parsed.pathname + parsed.search;
  } catch {
    return fallback;
  }
}
