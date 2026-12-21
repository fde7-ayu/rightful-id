// "How to connect your app to Rightful ID" guides returned by get_connect_guide
// (and summarised by add_app). Plain OpenID Connect: any standard library works.

import type { AppType } from "./validate.ts";

export type GuideInput = {
  issuer: string;
  projectId: string; // the shared project
  spaceId: string;
  spaceName: string;
  appName: string;
  appType: AppType;
  clientId: string;
  redirectUris: string[];
  postLogoutRedirectUris: string[];
  framework: string;
};

export const FRAMEWORKS = ["nextjs", "express", "react-spa", "python", "go", "api", "generic"] as const;

export function defaultFramework(t: AppType): string {
  if (t === "spa") return "react-spa";
  if (t === "api") return "api";
  if (t === "native") return "generic";
  return "nextjs";
}

export function scopesFor(projectId: string, appType: AppType): string {
  const s = ["openid", "profile", "email"];
  if (appType !== "spa") s.push("offline_access");
  s.push(`urn:zitadel:iam:org:project:id:${projectId}:aud`);
  return s.join(" ");
}

export function rolesClaim(projectId: string): string {
  return `urn:zitadel:iam:org:project:${projectId}:roles`;
}

export function endpoints(issuer: string) {
  return {
    issuer,
    discovery: `${issuer}/.well-known/openid-configuration`,
    authorization: `${issuer}/oauth/v2/authorize`,
    token: `${issuer}/oauth/v2/token`,
    userinfo: `${issuer}/oidc/v1/userinfo`,
    jwks: `${issuer}/oauth/v2/keys`,
    introspection: `${issuer}/oauth/v2/introspect`,
    end_session: `${issuer}/oidc/v1/end_session`,
  };
}

export function buildGuide(g: GuideInput): string {
  const fw = g.framework || defaultFramework(g.appType);
  const scope = scopesFor(g.projectId, g.appType);
  const claim = rolesClaim(g.projectId);
  const prefix = `${g.spaceId}:`;
  const ep = endpoints(g.issuer);
  const secretLine =
    g.appType === "web" || g.appType === "api"
      ? "RIGHTFUL_CLIENT_SECRET=<the secret you were given once; keep it in your secret manager>"
      : "# no client secret: this app uses PKCE";
  const redirect = g.redirectUris[0] ?? "<your redirect URI>";

  const head = [
    `# Connect "${g.appName}" to Rightful ID`,
    "",
    `Space: ${g.spaceName} (${g.spaceId})`,
    `App type: ${g.appType}`,
    "",
    "## Settings",
    "",
    "```env",
    `RIGHTFUL_ISSUER=${g.issuer}`,
    `RIGHTFUL_CLIENT_ID=${g.clientId}`,
    secretLine,
    `RIGHTFUL_PROJECT_ID=${g.projectId}`,
    `RIGHTFUL_ROLE_PREFIX=${prefix}`,
    "```",
    "",
    `- Discovery: ${ep.discovery}`,
    `- Scopes to request: \`${scope}\``,
    `- Redirect URIs registered: ${g.redirectUris.length ? g.redirectUris.join(", ") : "(none)"}`,
    `- After sign-out, return to: ${g.postLogoutRedirectUris.length ? g.postLogoutRedirectUris.join(", ") : "(none registered)"}`,
    `- Roles of the user are in the \`${claim}\` claim of the ID token and access token, as an object whose keys are role keys. This project is shared by many apps: use only keys that start with \`${prefix}\` and strip that prefix (\`${prefix}admin\` means your role \`admin\`). Ignore \`${prefix}_owner\`.`,
    "- Always use the authorization code flow with PKCE (S256). Never put a client secret in browser or mobile code.",
    "",
  ];

  return [...head, ...body(fw, g, scope, claim, redirect, ep).map((l) => l.replaceAll("__ROLES__", rolesExpr(prefix)))].join("\n");
}

// JS expression that turns the claim object `c` into this space's role names.
function rolesExpr(prefix: string): string {
  return `Object.keys(c ?? {}).filter((k) => k.startsWith("${prefix}") && k !== "${prefix}_owner").map((k) => k.slice(${prefix.length}))`;
}

function body(fw: string, g: GuideInput, scope: string, claim: string, redirect: string, ep: ReturnType<typeof endpoints>): string[] {
  const prefix = `${g.spaceId}:`;
  switch (fw) {
    case "nextjs":
      return [
        "## Next.js (Auth.js / next-auth v5)",
        "",
        "1. `npm install next-auth@beta`",
        "2. Register the redirect URI `https://<your-domain>/api/auth/callback/rightful` (use `update_redirect_uris` if it is not listed above). Set `AUTH_SECRET` (`npx auth secret`).",
        "3. Create `auth.ts`:",
        "",
        "```ts",
        'import NextAuth from "next-auth";',
        "",
        `const ROLES_CLAIM = "${claim}";`,
        "",
        "export const { handlers, auth, signIn, signOut } = NextAuth({",
        "  providers: [",
        "    {",
        '      id: "rightful",',
        '      name: "Rightful ID",',
        '      type: "oidc",',
        "      issuer: process.env.RIGHTFUL_ISSUER,",
        "      clientId: process.env.RIGHTFUL_CLIENT_ID,",
        "      clientSecret: process.env.RIGHTFUL_CLIENT_SECRET,",
        `      authorization: { params: { scope: "${scope}" } },`,
        '      checks: ["pkce", "state"],',
        "    },",
        "  ],",
        "  callbacks: {",
        "    jwt({ token, profile }) {",
        "      if (profile) { const c = (profile as any)[ROLES_CLAIM]; token.roles = __ROLES__; }",
        "      return token;",
        "    },",
        "    session({ session, token }) {",
        "      (session as any).roles = token.roles ?? [];",
        "      return session;",
        "    },",
        "  },",
        "});",
        "```",
        "",
        "4. `app/api/auth/[...nextauth]/route.ts`: `import { handlers } from \"@/auth\"; export const { GET, POST } = handlers;`",
        "5. Protect a page: `const session = await auth(); if (!session) redirect(\"/api/auth/signin\");` and check `session.roles.includes(\"admin\")` for role-based access.",
      ];
    case "express":
      return [
        "## Node.js / Express (openid-client v6)",
        "",
        "`npm install openid-client express-session`",
        "",
        "```js",
        'import * as oidc from "openid-client";',
        "",
        "const config = await oidc.discovery(new URL(process.env.RIGHTFUL_ISSUER), process.env.RIGHTFUL_CLIENT_ID, process.env.RIGHTFUL_CLIENT_SECRET);",
        `const REDIRECT_URI = "${redirect}";`,
        "",
        'app.get("/login", async (req, res) => {',
        "  const verifier = oidc.randomPKCECodeVerifier();",
        "  const state = oidc.randomState();",
        "  req.session.oidc = { verifier, state };",
        "  const url = oidc.buildAuthorizationUrl(config, {",
        "    redirect_uri: REDIRECT_URI,",
        `    scope: "${scope}",`,
        "    code_challenge: await oidc.calculatePKCECodeChallenge(verifier),",
        '    code_challenge_method: "S256",',
        "    state,",
        "  });",
        "  res.redirect(url.href);",
        "});",
        "",
        'app.get("/callback", async (req, res) => {',
        "  const { verifier, state } = req.session.oidc ?? {};",
        "  const tokens = await oidc.authorizationCodeGrant(config, new URL(req.originalUrl, REDIRECT_URI), {",
        "    pkceCodeVerifier: verifier,",
        "    expectedState: state,",
        "  });",
        "  const claims = tokens.claims();",
        `  const c = claims["${claim}"];`,
        "  req.session.user = { id: claims.sub, email: claims.email, roles: __ROLES__ };",
        '  res.redirect("/");',
        "});",
        "```",
        "",
        `Sign-out: redirect to \`oidc.buildEndSessionUrl(config, { id_token_hint, post_logout_redirect_uri })\` (endpoint ${ep.end_session}).`,
      ];
    case "react-spa":
      return [
        "## React single-page app (react-oidc-context + oidc-client-ts)",
        "",
        "`npm install react-oidc-context oidc-client-ts`",
        "",
        "```tsx",
        'import { AuthProvider, useAuth } from "react-oidc-context";',
        "",
        "const oidcConfig = {",
        "  authority: import.meta.env.VITE_RIGHTFUL_ISSUER,",
        "  client_id: import.meta.env.VITE_RIGHTFUL_CLIENT_ID,",
        `  redirect_uri: "${redirect}",`,
        `  scope: "${scope}",`,
        '  response_type: "code",',
        "  onSigninCallback: () => window.history.replaceState({}, document.title, window.location.pathname),",
        "};",
        "",
        "export function Root() {",
        "  return <AuthProvider {...oidcConfig}><App /></AuthProvider>;",
        "}",
        "",
        "function App() {",
        "  const auth = useAuth();",
        "  if (auth.isLoading) return <p>Loading…</p>;",
        "  if (!auth.isAuthenticated) return <button onClick={() => auth.signinRedirect()}>Sign in</button>;",
        `  const c = (auth.user?.profile as any)?.["${claim}"];`,
        "  const roles = __ROLES__;",
        "  return <p>Hello {auth.user?.profile.email}, roles: {roles.join(\", \")}</p>;",
        "}",
        "```",
        "",
        "Send `auth.user.access_token` as `Authorization: Bearer ...` to your API, and check it there (see the `api` guide). Never decide access only in the browser.",
      ];
    case "python":
      return [
        "## Python (Flask + Authlib)",
        "",
        "`pip install authlib requests flask`",
        "",
        "```python",
        "import os",
        "from authlib.integrations.flask_client import OAuth",
        "",
        "oauth = OAuth(app)",
        "oauth.register(",
        '    "rightful",',
        '    server_metadata_url=os.environ["RIGHTFUL_ISSUER"] + "/.well-known/openid-configuration",',
        '    client_id=os.environ["RIGHTFUL_CLIENT_ID"],',
        '    client_secret=os.environ["RIGHTFUL_CLIENT_SECRET"],',
        `    client_kwargs={"scope": "${scope}", "code_challenge_method": "S256"},`,
        ")",
        "",
        '@app.route("/login")',
        "def login():",
        `    return oauth.rightful.authorize_redirect("${redirect}")`,
        "",
        '@app.route("/callback")',
        "def callback():",
        "    token = oauth.rightful.authorize_access_token()",
        '    user = token["userinfo"]',
        `    prefix = "${g.spaceId}:"`,
        `    roles = [k[len(prefix):] for k in user.get("${claim}", {}) if k.startswith(prefix) and k != prefix + "_owner"]`,
        '    session["user"] = {"id": user["sub"], "email": user.get("email"), "roles": roles}',
        '    return redirect("/")',
        "```",
        "",
        "FastAPI / Starlette: same with `authlib.integrations.starlette_client.OAuth`.",
      ];
    case "go":
      return [
        "## Go (coreos/go-oidc + x/oauth2)",
        "",
        "`go get github.com/coreos/go-oidc/v3/oidc golang.org/x/oauth2`",
        "",
        "```go",
        "provider, err := oidc.NewProvider(ctx, os.Getenv(\"RIGHTFUL_ISSUER\"))",
        "conf := oauth2.Config{",
        "    ClientID:     os.Getenv(\"RIGHTFUL_CLIENT_ID\"),",
        "    ClientSecret: os.Getenv(\"RIGHTFUL_CLIENT_SECRET\"),",
        `    RedirectURL:  "${redirect}",`,
        "    Endpoint:     provider.Endpoint(),",
        `    Scopes:       strings.Fields("${scope}"),`,
        "}",
        "verifier := provider.Verifier(&oidc.Config{ClientID: conf.ClientID})",
        "",
        "// login: pv := oauth2.GenerateVerifier(); store pv and state in the session",
        "// http.Redirect(w, r, conf.AuthCodeURL(state, oauth2.S256ChallengeOption(pv)), http.StatusFound)",
        "",
        "// callback:",
        "tok, err := conf.Exchange(ctx, r.URL.Query().Get(\"code\"), oauth2.VerifierOption(pv))",
        "idToken, err := verifier.Verify(ctx, tok.Extra(\"id_token\").(string))",
        "var claims map[string]any",
        "_ = idToken.Claims(&claims)",
        `all, _ := claims["${claim}"].(map[string]any) // keys are role keys`,
        `// keep keys starting with "${g.spaceId}:" (not "${g.spaceId}:_owner") and strip the prefix`,
        "```",
      ];
    case "api":
      return [
        "## An API that checks Rightful ID access tokens",
        "",
        `Clients that call this API must request the scope \`urn:zitadel:iam:org:project:id:${g.projectId}:aud\`, so the token's audience contains the project.`,
        "",
        "Important: the project is shared by many teams' apps, so the audience alone doesn't prove the token was meant for you. Also check that the token's `azp` (or `client_id`) is one of your own space's client IDs (see get_space), and use only roles with your space prefix.",
        "",
        "Option A, JWT access tokens (local check, fast). Node with `jose`:",
        "",
        "```js",
        'import { createRemoteJWKSet, jwtVerify } from "jose";',
        "",
        `const JWKS = createRemoteJWKSet(new URL("${ep.jwks}"));`,
        "",
        "const MY_CLIENT_IDS = (process.env.RIGHTFUL_ALLOWED_CLIENT_IDS ?? \"\").split(\",\");",
        "",
        "export async function checkToken(authHeader) {",
        '  const token = authHeader?.replace(/^Bearer /i, "");',
        "  const { payload } = await jwtVerify(token, JWKS, {",
        "    issuer: process.env.RIGHTFUL_ISSUER,",
        "    audience: process.env.RIGHTFUL_PROJECT_ID,",
        "  });",
        "  if (!MY_CLIENT_IDS.includes(payload.azp ?? payload.client_id)) throw new Error(\"token was issued to another app\");",
        `  const c = payload["${claim}"];`,
        "  return { userId: payload.sub, roles: __ROLES__ };",
        "}",
        "```",
        "",
        `Option B, any token type (also sees revoked tokens): POST the token to ${ep.introspection} with HTTP basic auth \`RIGHTFUL_CLIENT_ID:RIGHTFUL_CLIENT_SECRET\` of an API app in this project and body \`token=<access token>\`. Accept it only if \`active\` is true and \`client_id\` is one of your space's apps; roles are in \`${claim}\` (keep the \`${prefix}\` ones).`,
      ];
    default:
      return [
        "## Any OpenID Connect library",
        "",
        `- Issuer / discovery: ${ep.discovery}`,
        `- Authorization endpoint: ${ep.authorization}`,
        `- Token endpoint: ${ep.token}`,
        `- Userinfo: ${ep.userinfo}`,
        `- JWKS: ${ep.jwks}`,
        `- End session: ${ep.end_session}`,
        "",
        g.appType === "native"
          ? "Native apps: open the system browser (not an embedded web view), use the authorization code flow with PKCE, and receive the code on the registered redirect URI (custom scheme or http://127.0.0.1 loopback). AppAuth (iOS/Android) works out of the box."
          : "Use the authorization code flow with PKCE, exchange the code at the token endpoint, and read the user's roles from the roles claim.",
      ];
  }
}
