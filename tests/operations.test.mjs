import { test } from "node:test";
import assert from "node:assert/strict";
import { randomBytes, createHash, timingSafeEqual } from "node:crypto";
import { admin } from "../worker/admin.js";
import { channel, outlet } from "../src/site/traffic.js";
import { dayAt, parseEvent } from "../worker/metrics.js";
import { searchReport } from "../worker/search.js";
import { allPages } from "../src/site/routes.ts";

test("analytics accept only known event categories and routes; legacy rows stay comparable", () => {
  for (const p of allPages)
    assert.deepEqual(
      parseEvent(
        "/api/events/site/" +
          (p.id || p.page) +
          "/" +
          p.locale +
          "/view/direct",
      ),
      [p.id || p.page, p.locale, "view", "direct"],
    );
  assert.deepEqual(
    parseEvent("/api/events/purchase-whatsapp/es48a/id"),
    parseEvent("/api/events/site/es48a/id/sales/none"),
  );
  for (const suffix of [
    "admin/id/view/direct",
    "es48a/de/sales/none",
    "products/id/sales/google",
    "products/id/view/unknown",
    "home/id/view/none",
  ])
    assert.equal(parseEvent("/api/events/site/" + suffix), undefined);
  assert.equal(dayAt(0, Date.parse("2026-12-14T17:00:00Z")), "2026-12-15");
  assert.equal(dayAt(-1, Date.parse("2026-12-14T17:00:00Z")), "2026-12-14");
});
test("referral categories and channels never include raw URLs or WhatsApp text", () => {
  const host = "https://escool.id";
  assert.equal(channel("", host), "direct");
  assert.equal(channel(host + "/?utm_source=chatgpt.com", host), "internal");
  assert.equal(channel("https://chatgpt.com/share/private", host), "chatgpt");
  assert.equal(channel("https://chatgpt.com.example.org/", host), "other");
  assert.equal(
    channel("https://www.google.co.id/search?q=private", host),
    "google",
  );
  const c = { sales: "621", service: "622", director: "623" };
  for (const k of Object.keys(c))
    assert.equal(
      outlet(new URL("https://wa.me/" + c[k] + "?text=secret"), c),
      k,
    );
  assert.equal(
    outlet(new URL("https://www.tiktok.com/@soocool.indonesia"), c),
    undefined,
  );
  assert.equal(outlet(new URL("https://vt.tiktok.com/path"), c), "tiktok");
  assert.equal(
    outlet(new URL("https://shopee.co.id/soocool.mall"), c),
    "shopee",
  );
});
test("admin pages and API fail closed, enforce origin, expiry, logout and rotation", async (t) => {
  Object.defineProperty(crypto.subtle, "timingSafeEqual", {
    configurable: true,
    value: timingSafeEqual,
  });
  t.after(() => {
    delete crypto.subtle.timingSafeEqual;
  });
  const key = randomBytes(32).toString("hex"),
    origin = "https://escool.id",
    sessions = new Map();
  const db = {
    issue(hash, expires) {
      sessions.set(hash, expires);
    },
    session(hash, logout) {
      if (logout) sessions.delete(hash);
      const exp = sessions.get(hash);
      return exp > Date.now() ? exp : 0;
    },
    stats() {
      return { private: true };
    },
  };
  const env = {
    ADMIN_KEY_SHA256: createHash("sha256").update(key).digest("hex"),
    ADMIN_ORIGIN: origin,
    PURCHASE_CLICKS: { getByName: () => db },
  };
  const run = (path, cookie = "", body = "", from = origin) => {
    const url = new URL("/admin/" + path, origin);
    return admin(
      new Request(url, {
        method: body ? "POST" : "GET",
        headers: {
          origin: from,
          cookie,
          "Content-Type": "application/x-www-form-urlencoded",
          "Content-Length": String(body.length),
        },
        body: body || undefined,
      }),
      env,
      url,
      { dashboard: "secret stats", login: "public login" },
    );
  };
  assert.equal(await (await run("")).text(), "public login");
  for (const path of ["stats", "session", "search", "geo"])
    assert.equal((await run(path)).status, 401);
  assert.equal(
    (await run("login", "", "key=" + key, "https://other.example")).status,
    403,
  );
  assert.equal(
    (await run("login", "", "key=" + env.ADMIN_KEY_SHA256)).status,
    401,
  );
  const signIn = async () => {
    const res = await run("login", "", "key=" + key);
    assert.equal(res.status, 303);
    const value = res.headers.get("Set-Cookie");
    assert.match(value, /HttpOnly; Secure; SameSite=Strict/);
    assert.ok(!value.includes(key));
    return value.split(";")[0];
  };
  const cookie = await signIn();
  assert.equal(await (await run("", cookie)).text(), "secret stats");
  const res = await run("stats", cookie);
  assert.equal((await res.json()).private, true);
  assert.match(res.headers.get("cache-control"), /no-store/);
  assert.equal((await run("stats?days=999", cookie)).status, 400);
  assert.equal((await run("logout", cookie, "x=1")).status, 303);
  assert.equal((await run("stats", cookie)).status, 401);
  const second = await signIn();
  for (const hash of sessions.keys()) sessions.set(hash, Date.now() - 1);
  assert.equal((await run("stats", second)).status, 401);
  const third = await signIn();
  env.ADMIN_KEY_SHA256 = "f".repeat(64);
  assert.equal((await run("stats", third)).status, 401);
  delete env.ADMIN_KEY_SHA256;
  assert.equal((await run("", third)).status, 404);
});
test("Search Console does not fabricate counts without credentials", async () => {
  assert.deepEqual(await searchReport({}, 7), { state: "unconfigured" });
});
test("read-only Search Console adapter requests totals and queries without credentials in URLs", async (t) => {
  const pair = await crypto.subtle.generateKey(
    {
      name: "RSASSA-PKCS1-v1_5",
      modulusLength: 2048,
      publicExponent: new Uint8Array([1, 0, 1]),
      hash: "SHA-256",
    },
    true,
    ["sign", "verify"],
  );
  const private_key = Buffer.from(
    await crypto.subtle.exportKey("pkcs8", pair.privateKey),
  ).toString("base64");
  const env = {
    GSC_SERVICE_ACCOUNT: JSON.stringify({
      private_key,
      client_email: "test@example.invalid",
    }),
  };
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    calls.push(url);
    if (url === "https://oauth2.googleapis.com/token") {
      const claim = JSON.parse(
        Buffer.from(
          options.body.get("assertion").split(".")[1],
          "base64url",
        ).toString(),
      );
      assert.equal(
        claim.scope,
        "https://www.googleapis.com/auth/webmasters.readonly",
      );
      return Response.json({ access_token: "mock" });
    }
    assert.match(url, /sites\/sc-domain%3Aescool.id\/searchAnalytics\/query$/);
    assert.equal(options.headers.Authorization, "Bearer mock");
    const { startDate, endDate, dimensions } = JSON.parse(options.body);
    assert.equal((Date.parse(endDate) - Date.parse(startDate)) / 86400000, 6);
    return Response.json({
      rows: dimensions.length
        ? [{ keys: ["mesin es"], clicks: 1 }]
        : [{ clicks: 3 }],
    });
  });
  const result = await searchReport(env, 7);
  assert.equal(result.summary.clicks, 3);
  assert.equal(result.queries[0].keys[0], "mesin es");
  assert.equal(calls.length, 3);
});
