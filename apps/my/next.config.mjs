/**
 * Security headers for every response.
 *
 * CSP notes: Next.js injects inline bootstrap scripts, and layout.tsx sets the
 * theme with a tiny inline script, so script-src needs 'unsafe-inline' (a
 * nonce-based policy would need middleware on every request). Everything else
 * is locked to this origin: no framing, no plugins, no foreign forms.
 * Avatars and the TOTP QR code are data: URLs, hence img-src data: blob:.
 */
const isDev = process.env.NODE_ENV !== "production";

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self'${isDev ? " ws: wss:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  // Sign-out posts to /logout, which redirects to the IdP's end_session page on
  // another origin. Chrome applies form-action to redirects too, so the IdP
  // origin must be allowed or sign-out is blocked.
  `form-action 'self' ${process.env.OIDC_ISSUER ? new URL(process.env.OIDC_ISSUER).origin : "https:"}`,
  "frame-ancestors 'none'",
  "manifest-src 'self'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  ...(isDev ? [] : [{ key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" }]),
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Account data, tokens and sign-in redirects must never be stored by a
      // shared cache (the Railway CDN in front of this service included).
      { source: "/account/:path*", headers: [{ key: "Cache-Control", value: "private, no-store" }] },
      { source: "/api/:path*", headers: [{ key: "Cache-Control", value: "private, no-store" }] },
      { source: "/login", headers: [{ key: "Cache-Control", value: "private, no-store" }] },
      { source: "/callback", headers: [{ key: "Cache-Control", value: "private, no-store" }] },
      { source: "/logout", headers: [{ key: "Cache-Control", value: "private, no-store" }] },
    ];
  },
};

export default nextConfig;
