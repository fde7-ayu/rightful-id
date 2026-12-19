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
  // Zitadel supports both v1 and v2; v1 is the long-stable default.
  get authorize(): string {
    return `${config.issuer}/oauth/v1/authorize`;
  },
  get token(): string {
    return `${config.issuer}/oauth/v1/token`;
  },
  get userinfo(): string {
    return `${config.issuer}/oidc/v1/userinfo`;
  },
  get endSession(): string {
    return `${config.issuer}/oauth/v1/end_session`;
  },
} as const;
