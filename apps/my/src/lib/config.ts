/**
 * Rightful ID — "My Account" portal configuration.
 *
 * All values come from environment variables so the same build can be
 * deployed to any environment (Railway service on my.rightfulstack.com).
 * Values are resolved lazily (per request) so the build never requires
 * them; a missing variable surfaces as a clear error at runtime instead.
 */

function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const config = {
  /** OIDC issuer, e.g. https://id.rightfulstack.com */
  get issuer(): string {
    return required("OIDC_ISSUER", "https://id.rightfulstack.com").replace(/\/+$/, "");
  },
  get clientId(): string {
    return required("OIDC_CLIENT_ID");
  },
  get clientSecret(): string {
    return process.env.OIDC_CLIENT_SECRET ?? "";
  },
  get redirectUri(): string {
    return required("OIDC_REDIRECT_URI", "https://my.rightfulstack.com/callback");
  },
  /** Public origin of this portal (scheme + host), derived from OIDC_REDIRECT_URI.
   *  Railway containers see Host: 0.0.0.0:8080, so request.url.origin is unusable
   *  for building absolute redirects — always use this instead. */
  get publicOrigin(): string {
    return new URL(config.redirectUri).origin;
  },
  get port(): number {
    return Number(process.env.PORT ?? 3000);
  },
  /** Secret used to sign the session cookie (HMAC-SHA256). */
  get sessionSecret(): string {
    return required("SESSION_SECRET");
  },
  scopes: "openid profile email",
} as const;

export const endpoints = {
  // Zitadel v4 serves the OIDC endpoints under /oauth/v2/* (confirmed via
  // /.well-known/openid-configuration); userinfo/end_session stay under /oidc/v1/*.
  get authorize(): string {
    return `${config.issuer}/oauth/v2/authorize`;
  },
  get token(): string {
    return `${config.issuer}/oauth/v2/token`;
  },
  get userinfo(): string {
    return `${config.issuer}/oidc/v1/userinfo`;
  },
  get endSession(): string {
    return `${config.issuer}/oidc/v1/end_session`;
  },
} as const;
