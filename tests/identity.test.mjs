import { test } from "node:test";
import assert from "node:assert/strict";
import { generateKeyPair, SignJWT, exportJWK } from "jose";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { Script } from "node:vm";
import { address, googleIdentity, validClient } from "../worker/identity.js";
import { admin } from "../worker/admin.js";

const client = "123456789-testclient.apps.googleusercontent.com",
  email = "owner@gmail.com";
const now = () => Math.floor(Date.now() / 1000);
const pair = await generateKeyPair("RS256");
const sign = (claims = {}, key = pair.privateKey) =>
  new SignJWT({
    sub: "subject-1",
    aud: client,
    nonce: "fresh",
    iat: now(),
    exp: now() + 300,
    email,
    email_verified: true,
    iss: "https://accounts.google.com",
    ...claims,
  })
    .setProtectedHeader({ alg: "RS256", kid: "local-test" })
    .sign(key);

test("Google rejects wrong client, stale tokens, invalid signatures and unverified domains", async () => {
  assert.equal(address(" Person+tag@Example.com "), "person+tag@example.com");
  for (const bad of [
    "html<@example.org",
    "x@@test.org",
    "bad",
    "..@test.org",
    null,
  ])
    assert.equal(address(bad), "");
  assert.equal(validClient('x" onclick="1'), false);
  const read = (token) =>
    googleIdentity(token, client, "fresh", pair.publicKey);
  assert.deepEqual(await read(await sign()), { email, subject: "subject-1" });
  assert.equal(
    (await read(await sign({ email: "a@example.org", hd: "example.org" })))
      .email,
    "a@example.org",
  );
  for (const bad of [
    { nonce: "wrong" },
    { iss: "not-google" },
    { aud: "other" },
    { azp: "wrong" },
    { email_verified: false },
    { email: "old@example.com" },
    { sub: "" },
    { iat: now() - 600 },
    { exp: now() - 60 },
  ])
    await assert.rejects(read(await sign(bad)));
  await assert.rejects(
    read(await sign({}, (await generateKeyPair("RS256")).privateKey)),
  );
});
test("Google session is bound to the browser and removes management controls for ordinary admins", async (t) => {
  const origin = "https://escool.id",
    verifier = "a".repeat(64);
  const jwk = {
    ...(await exportJWK(pair.publicKey)),
    alg: "RS256",
    kid: "local-test",
    use: "sig",
  };
  t.mock.method(globalThis, "fetch", async (url) => {
    assert.equal(String(url), "https://www.googleapis.com/oauth2/v3/certs");
    return Response.json({ keys: [jwk] });
  });
  let session;
  const db = {
    clientId: () => client,
    issueGoogle: (x) => {
      if (x.email !== email) return false;
      session = x;
      return true;
    },
    session: (hash, logout) => {
      if (hash !== session?.hash) return false;
      if (logout) {
        session = null;
        return false;
      }
      return { role: "admin", expires: session.expires };
    },
    stats: () => ({ ok: true }),
  };
  const env = {
    ADMIN_ORIGIN: origin,
    ADMIN_KEY_SHA256: verifier,
    PURCHASE_CLICKS: { getByName: () => db },
  };
  const files = Object.fromEntries(
    ["dashboard", "login", "google", "members"].map((f) => [
      f,
      readFileSync(
        new URL("../worker/" + f + ".html", import.meta.url),
        "utf8",
      ),
    ]),
  );
  for (const file of Object.values(files))
    for (const [, code] of file.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g))
      new Script(code);
  const req = (path, cookie = "", input, from = origin) => {
    const body = input && JSON.stringify(input),
      url = new URL("/admin/" + path, origin);
    return admin(
      new Request(url, {
        method: body ? "POST" : "GET",
        headers: {
          cookie,
          origin: from,
          "Content-Type": "application/json",
          "Content-Length": String(body?.length || 0),
        },
        body,
      }),
      env,
      url,
      files,
    );
  };
  const page = await req(""),
    html = await page.text();
  assert.ok(html.includes(client));
  assert.ok(!html.includes(email) && !html.includes('name="key"'));
  assert.ok(
    !(await (await req("recovery")).text()).includes("accounts.google.com"),
  );
  const challenge = page.headers.get("set-cookie").split(";")[0];
  const nonce = createHash("sha256")
    .update(challenge.split("=")[1])
    .digest("hex");
  assert.ok(html.includes(nonce));
  const input = { nonce, credential: await sign({ nonce }) };
  assert.equal((await req("google", "", input)).status, 403);
  assert.equal(
    (await req("google", challenge, input, "https://unknown.example")).status,
    403,
  );
  assert.equal(
    (await req("google", challenge, { nonce, credential: await sign() }))
      .status,
    401,
  );
  assert.equal(
    (
      await req("google", challenge, {
        nonce,
        credential: await sign({ nonce, email: "unknown@gmail.com" }),
      })
    ).status,
    403,
  );
  const result = await req("google", challenge, input);
  assert.equal(result.status, 204);
  const cookie = result.headers.get("set-cookie").split(";")[0];
  assert.equal((await req("stats", cookie)).status, 200);
  assert.ok(!(await (await req("", cookie)).text()).includes("管理员设置"));
  assert.equal((await req("members", cookie)).status, 403);
  assert.equal(
    (await req("accounts", cookie, { action: "add", email })).status,
    403,
  );
  await req("logout", cookie, {});
  assert.equal((await req("stats", cookie)).status, 401);
});
