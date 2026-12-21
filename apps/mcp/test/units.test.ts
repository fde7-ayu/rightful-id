import { test } from "node:test";
import assert from "node:assert/strict";
import { RateLimiter } from "../src/support.ts";
import { checkRedirectUri } from "../src/validate.ts";
import { TokenVerifier, AuthError } from "../src/auth.ts";

test("rate limiter allows N writes a minute per user", () => {
  const l = new RateLimiter(2);
  assert.ok(l.allow("a", 0));
  assert.ok(l.allow("a", 1));
  assert.ok(!l.allow("a", 2));
  assert.ok(l.allow("b", 2));
  assert.ok(l.allow("a", 60_001));
});

test("redirect URI rules", () => {
  assert.equal(checkRedirectUri("https://app.zappian.com/cb", "web", false), false);
  assert.equal(checkRedirectUri("http://localhost:3000/cb", "web", true), true);
  assert.throws(() => checkRedirectUri("http://localhost:3000/cb", "web", false));
  assert.throws(() => checkRedirectUri("com.zappian.app:/cb", "web", false));
  assert.equal(checkRedirectUri("com.zappian.app:/cb", "native", false), false);
  assert.throws(() => checkRedirectUri("myapp:/cb", "native", false));
  assert.throws(() => checkRedirectUri("data:text/html,x", "native", false));
  assert.throws(() => checkRedirectUri("https://user:pw@x.com/cb", "web", false));
});

test("required role and allowed organisations", async () => {
  const cfg: any = { issuer: "http://i", mcpProjectId: "1", introspectClientId: "c", introspectClientSecret: "s", allowedOrgIds: ["o1"], requiredRole: "developer" };
  const mk = (claims: any) =>
    new TokenVerifier(cfg, {} as any, (async () => new Response(JSON.stringify({ active: true, aud: ["1"], sub: "u", iss: "http://i", ...claims }))) as any);
  await assert.rejects(mk({ "urn:zitadel:iam:user:resourceowner:id": "o1" }).verify("t1"), (e: any) => e instanceof AuthError && e.status === 403);
  await assert.rejects(mk({ "urn:zitadel:iam:user:resourceowner:id": "o2", "urn:zitadel:iam:org:project:1:roles": { developer: {} } }).verify("t2"), (e: any) => e.status === 403);
  const id = await mk({ "urn:zitadel:iam:user:resourceowner:id": "o1", "urn:zitadel:iam:org:project:1:roles": { developer: {} } }).verify("t3");
  assert.deepEqual(id.roles, ["developer"]);
  await assert.rejects(mk({ iss: "http://evil" }).verify("t4"), (e: any) => e.status === 401);
});
