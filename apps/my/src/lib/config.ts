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

/** Minimum length of SESSION_SECRET. The session key is derived from it with
 *  HKDF, so the secret itself must carry enough entropy (32+ random chars). */
export const MIN_SESSION_SECRET_LENGTH = 32;

/** How long a sign-in counts as "recent" for sensitive actions (seconds). */
export const RECENT_AUTH_SECONDS = 5 * 60;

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
  /** Base URL of the ZITADEL core API. Defaults to the issuer. */
  get coreUrl(): string {
    return (process.env.ZITADEL_CORE_URL ?? config.issuer).replace(/\/+$/, "");
  },
  /** Host ZITADEL uses to pick the instance (the issuer's host). */
  get instanceHost(): string {
    return new URL(config.issuer).host;
  },
  /**
   * Secret the session encryption key is derived from. Throws when missing or
   * too short, which makes every session operation fail closed (no cookie is
   * ever written or accepted with a weak key).
   */
  get sessionSecret(): string {
    const value = required("SESSION_SECRET");
    if (value.length < MIN_SESSION_SECRET_LENGTH) {
      throw new Error(`SESSION_SECRET must be at least ${MIN_SESSION_SECRET_LENGTH} characters`);
    }
    return value;
  },
  /**
   * Scopes requested at sign-in. The ZITADEL audience scope puts the ZITADEL
   * project into the access token's audience, so the user's own token can call
   * the ZITADEL APIs for self-service (no admin token involved).
   */
  scopes: "openid profile email urn:zitadel:iam:org:project:id:zitadel:aud",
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
  get discovery(): string {
    return `${config.issuer}/.well-known/openid-configuration`;
  },
} as const;
