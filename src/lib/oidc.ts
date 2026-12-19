import { config, endpoints } from "./config";
import type { SessionUser } from "./session";

/**
 * Hand-rolled OIDC Authorization Code flow against the Rightful ID issuer.
 * Uses plain fetch — no SDK dependencies.
 */

export function buildAuthorizeUrl(state: string): string {
  const params = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    response_type: "code",
    scope: config.scopes,
    state,
  });
  return `${endpoints.authorize}?${params.toString()}`;
}

interface TokenResponse {
  access_token: string;
  id_token?: string;
  token_type?: string;
  expires_in?: number;
}

export async function exchangeCode(code: string): Promise<TokenResponse> {
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    redirect_uri: config.redirectUri,
    client_id: config.clientId,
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
    const text = await res.text().catch(() => "");
    throw new Error(`Token exchange failed (${res.status}): ${text.slice(0, 300)}`);
  }
  return (await res.json()) as TokenResponse;
}

interface UserinfoResponse {
  sub: string;
  name?: string;
  email?: string;
  email_verified?: boolean;
  picture?: string;
}

export async function fetchUserinfo(accessToken: string): Promise<UserinfoResponse> {
  const res = await fetch(endpoints.userinfo, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/json",
    },
    cache: "no-store",
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Userinfo request failed (${res.status}): ${text.slice(0, 300)}`);
  }
  return (await res.json()) as UserinfoResponse;
}

export async function completeLogin(code: string): Promise<SessionUser> {
  const tokens = await exchangeCode(code);
  const userinfo = await fetchUserinfo(tokens.access_token);
  const expiresIn = tokens.expires_in ?? 3600;
  return {
    sub: userinfo.sub,
    name: userinfo.name,
    email: userinfo.email,
    emailVerified: userinfo.email_verified,
    picture: userinfo.picture,
    accessToken: tokens.access_token,
    idToken: tokens.id_token,
    expiresAt: Math.floor(Date.now() / 1000) + expiresIn,
  };
}
