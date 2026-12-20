#!/usr/bin/env node
// Dependency-free static server for the Zitadel Management Console SPA.
//
// Serves the console static dir on http://127.0.0.1:8123 with SPA fallback
// (unknown paths -> index.html, so the Angular client router takes over).
//
// The built index.html uses <base href="/ui/console/"/>, so the browser
// requests assets under /ui/console/*; those requests are mapped into the
// static dir as well. Both http://127.0.0.1:8123/ and
// http://127.0.0.1:8123/ui/console/ work.
//
// Usage: node verify/serve.mjs
// Env:   PORT (default 8123), HOST (default 127.0.0.1), STATIC_DIR

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';

const PORT = Number(process.env.PORT || 8123);
const HOST = process.env.HOST || '127.0.0.1';
const ROOT =
  process.env.STATIC_DIR ||
  '/home/dex/RightFulLabs/id/local/zitadel-core-wt/internal/api/ui/console/static';
const BASE_PREFIX = '/ui/console/'; // must match <base href> in index.html

// The real Zitadel Go server synthesizes /assets/environment.json at runtime
// (see internal/api/ui/console/console.go createEnvironmentJSON); the static
// dir does not contain it and the Angular app refuses to bootstrap without
// it. Synthesize a minimal local one here instead of touching the static dir.
const ENV_PATHS = new Set([
  BASE_PREFIX + 'assets/environment.json',
  '/assets/environment.json',
]);
const ENV_JSON = JSON.stringify({
  api: `http://${HOST}:${PORT}`,
  issuer: `http://${HOST}:${PORT}`,
  clientid: 'local-baseline',
  customer_portal: '',
  instance_management_url: '',
  exhausted: false,
});

// The console SPA also performs OIDC discovery against the issuer before
// rendering its first screen (login). Serve a minimal discovery document so
// the app renders the real login screen instead of an error toast.
const ORIGIN = `http://${HOST}:${PORT}`;
const DISCOVERY_JSON = JSON.stringify({
  issuer: ORIGIN,
  authorization_endpoint: `${ORIGIN}/oauth/v2/authorize`,
  token_endpoint: `${ORIGIN}/oauth/v2/token`,
  introspection_endpoint: `${ORIGIN}/oauth/v2/introspect`,
  revocation_endpoint: `${ORIGIN}/oauth/v2/revocation`,
  end_session_endpoint: `${ORIGIN}/oauth/v2/end`,
  device_authorization_endpoint: `${ORIGIN}/oauth/v2/device/auth`,
  pushed_authorization_request_endpoint: `${ORIGIN}/oauth/v2/par`,
  userinfo_endpoint: `${ORIGIN}/oidc/v1/userinfo`,
  jwks_uri: `${ORIGIN}/oauth/v2/jwks`,
  response_types_supported: ['code', 'token', 'id_token', 'id_token token'],
  id_token_signing_alg_values_supported: ['RS256'],
  scopes_supported: ['openid', 'profile', 'email', 'offline_access'],
  subject_types_supported: ['public'],
  grant_types_supported: [
    'authorization_code',
    'implicit',
    'refresh_token',
    'urn:ietf:params:oauth:grant-type:device_code',
  ],
  code_challenge_methods_supported: ['S256', 'plain'],
  token_endpoint_auth_methods_supported: ['none', 'client_secret_basic', 'client_secret_post'],
});
const WELL_KNOWN_PATHS = new Set(['/.well-known/openid-configuration']);

// The real Zitadel Go server renders the login UI at /oauth/v2/authorize for
// unauthenticated visitors. The login UI static build is not part of the
// console static dir, so locally we settle the app on the console's own
// unauthenticated landing screen (route "signedout") instead of letting the
// SPA bounce in a loop. /oauth/v2/jwks gets valid (empty) JSON so the oidc
// library never parses HTML.
const JWKS_JSON = JSON.stringify({ keys: [] });
const AUTHORIZE_PREFIX = '/oauth/v2/authorize';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.eot': 'application/vnd.ms-fontobject',
  '.txt': 'text/plain; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.wasm': 'application/wasm',
};

// Map a request path to a file inside ROOT (or null if unsafe/unknown).
function resolveFile(urlPath) {
  let p;
  try {
    p = decodeURIComponent(urlPath);
  } catch {
    return null;
  }
  // The app lives under its base-href; strip it so /ui/console/x -> /x.
  if (p === BASE_PREFIX.replace(/\/$/, '')) p = '/';
  else if (p.startsWith(BASE_PREFIX)) p = p.slice(BASE_PREFIX.length - 1);
  if (p === '' || p === '/') p = '/index.html';
  const full = normalize(join(ROOT, p));
  if (full !== ROOT && !full.startsWith(ROOT + sep)) return null; // traversal guard
  return full;
}

async function readFileOrNull(p) {
  try {
    return await readFile(p);
  } catch {
    return null;
  }
}

const server = createServer(async (req, res) => {
  try {
    const urlPath = (req.url || '/').split('?')[0];
    if (urlPath.startsWith(AUTHORIZE_PREFIX)) {
      res.writeHead(302, { Location: BASE_PREFIX + 'signedout' });
      res.end();
      return;
    }
    if (urlPath === '/oauth/v2/jwks') {
      const body = Buffer.from(JWKS_JSON);
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Length': body.length,
        'Cache-Control': 'no-store',
      });
      res.end(req.method === 'HEAD' ? undefined : body);
      return;
    }
    if (WELL_KNOWN_PATHS.has(urlPath)) {
      const body = Buffer.from(DISCOVERY_JSON);
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Length': body.length,
        'Cache-Control': 'no-store',
      });
      res.end(req.method === 'HEAD' ? undefined : body);
      return;
    }
    if (ENV_PATHS.has(urlPath)) {
      const body = Buffer.from(ENV_JSON);
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Length': body.length,
        'Cache-Control': 'no-store',
      });
      res.end(req.method === 'HEAD' ? undefined : body);
      return;
    }
    let file = resolveFile(urlPath);
    let body = file ? await readFileOrNull(file) : null;
    let contentType = file
      ? MIME[extname(file).toLowerCase()] || 'application/octet-stream'
      : null;

    if (!body) {
      // SPA fallback: anything not found on disk serves index.html.
      file = join(ROOT, 'index.html');
      body = await readFileOrNull(file);
      contentType = MIME['.html'];
    }
    if (!body) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('index.html missing from static dir');
      return;
    }
    res.writeHead(200, {
      'Content-Type': contentType,
      'Content-Length': body.length,
      'Cache-Control': 'no-store',
    });
    res.end(req.method === 'HEAD' ? undefined : body);
  } catch (e) {
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(String((e && e.message) || e));
  }
});

server.listen(PORT, HOST, () => {
  console.log(
    `serving ${ROOT}\n  at http://${HOST}:${PORT}/ (and ${HOST}:${PORT}${BASE_PREFIX}), SPA fallback -> index.html`
  );
});