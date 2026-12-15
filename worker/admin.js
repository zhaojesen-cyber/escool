import { address, googleIdentity, validClient } from "./identity.js";
import { configured } from "./updates.js";
import { searchReport } from "./search.js";

const challengeName = "__Host-escool_google";
const sessionName = "__Host-escool_ops";
const lifetime = 8 * 60 * 60;
const attempts = new Map();
function randomHex() {
  return Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
}
async function digest(text) {
  const buffer = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(text),
  );
  return Array.from(new Uint8Array(buffer), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
}
function headers(nonce) {
  return {
    "Cache-Control": "private, no-store, max-age=0",
    "X-Robots-Tag": "noindex, nofollow, noarchive",
    "X-Frame-Options": "DENY",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "same-origin",
    "Content-Security-Policy": `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'`,
  };
}
const validHex = (value) =>
  typeof value === "string" && /^[a-f0-9]{64}$/.test(value);
function permitted(ip) {
  const now = Date.now();
  for (const [key, v] of attempts) if (v.until <= now) attempts.delete(key);
  const bucket = attempts.get(ip) || { until: now + 60000, n: 0 };
  if (attempts.size < 2048 || attempts.has(ip)) attempts.set(ip, bucket);
  return ++bucket.n <= 8;
}
export async function admin(
  request,
  env,
  url,
  { login, dashboard, google, members },
) {
  const nonce = randomHex();
  const cookie = (name) =>
    (request.headers.get("Cookie") || "")
      .split(/;\s*/)
      .find((x) => x.startsWith(name + "="))
      ?.slice(name.length + 1);
  const sessionCookie = (name, value, age) =>
    name +
    "=" +
    value +
    "; Path=/; Max-Age=" +
    age +
    "; HttpOnly; Secure; SameSite=Strict";
  const respond = (body, status = 200, extra = {}) =>
    new Response(body, { status, headers: { ...headers(nonce), ...extra } });
  const html = (body, status) =>
    respond(body, status, { "Content-Type": "text/html; charset=utf-8" });
  const json = (data, status) =>
    respond(JSON.stringify(data), status, {
      "Content-Type": "application/json; charset=utf-8",
    });
  const redirect = (value, age) =>
    respond(null, 303, {
      Location: "/admin/",
      "Set-Cookie": sessionCookie(sessionName, value, age),
    });
  const path = url.pathname;
  if (url.origin !== env.ADMIN_ORIGIN || !validHex(env.ADMIN_KEY_SHA256))
    return respond(null, 404);
  const db = env.PURCHASE_CLICKS.getByName("purchasing");
  const post = request.method === "POST";
  if (!post && request.method !== "GET") return respond(null, 405);
  if (post && request.headers.get("Origin") !== url.origin)
    return respond(null, 403);
  if (
    post &&
    path !== "/admin/logout" &&
    !(
      Number(request.headers.get("content-length") ?? Infinity) <=
      (path === "/admin/google" ? 8192 : 1024)
    )
  )
    return respond(null, 413);
  if (path === "/admin/login" && post) {
    if (!permitted(request.headers.get("cf-connecting-ip") || "local"))
      return html(
        login.replace("<!--notice-->", "操作过于频繁，请稍后再试。"),
        429,
      );
    if (
      !request.headers
        .get("Content-Type")
        ?.startsWith("application/x-www-form-urlencoded")
    )
      return respond(null, 415);
    const key = new URLSearchParams(await request.text()).get("key")?.trim();
    const bytes = new TextEncoder();
    if (
      !validHex(key) ||
      !crypto.subtle.timingSafeEqual(
        bytes.encode(await digest(key)),
        bytes.encode(env.ADMIN_KEY_SHA256),
      )
    )
      return html(
        login.replace("<!--notice-->", "管理密钥不正确，请重新输入。"),
        401,
      );
    const token = randomHex();
    await db.issue(
      await digest(env.ADMIN_KEY_SHA256 + token),
      Date.now() + lifetime * 1000,
    );
    return redirect(token, lifetime);
  }
  if (post && path === "/admin/google") {
    if (!permitted(request.headers.get("cf-connecting-ip") || "local"))
      return json({ error: "limited" }, 429);
    if (request.headers.get("Content-Type") !== "application/json")
      return respond(null, 415);
    const challenge = cookie(challengeName);
    const input = await request.json().catch(() => null);
    if (
      !validHex(challenge) ||
      !validHex(input?.nonce) ||
      input.nonce !== (await digest(challenge))
    )
      return json({ error: "expired" }, 403);
    const client = await db.clientId();
    if (!validClient(client)) return respond(null, 403);
    let identity;
    try {
      identity = await googleIdentity(input.credential, client, input.nonce);
    } catch {
      return json({ error: "invalid" }, 401);
    }
    const token = randomHex();
    const ok = await db.issueGoogle({
      ...identity,
      client,
      nonce: input.nonce,
      hash: await digest(env.ADMIN_KEY_SHA256 + token),
      expires: Date.now() + lifetime * 1000,
    });
    if (!ok) return json({ error: "denied" }, 403);
    const result = respond(null, 204, {
      "Set-Cookie": sessionCookie(sessionName, token, lifetime),
    });
    result.headers.append("Set-Cookie", sessionCookie(challengeName, "", 0));
    return result;
  }
  const token = cookie(sessionName);
  const logout = path === "/admin/logout" && post;
  const hash = validHex(token)
    ? await digest(env.ADMIN_KEY_SHA256 + token)
    : null;
  const session = hash && (await db.session(hash, logout));
  if (logout) return redirect("", 0);
  const expires = typeof session === "number" ? session : session?.expires;
  const manager = typeof session === "number" || session?.role === "owner";
  if (
    !post &&
    (path === "/admin/" || path === "/admin" || path === "/admin/recovery")
  ) {
    if (expires)
      return html(
        dashboard
          .replace("NONCE_VALUE", nonce)
          .replace("SESSION_TTL", String(Math.max(0, expires - Date.now())))
          .replace(
            "<!--members-->",
            manager
              ? '<a href="/admin/members" style="color:#185997">管理员设置</a>'
              : "",
          )
          .replace("ROLE_LABEL", manager ? "主管理员" : "管理员"),
      );
    if (path === "/admin/recovery" || !google) return html(login);
    const client = await db.clientId();
    if (!validClient(client)) return html(login);
    const challenge = randomHex();
    const text = google
      .replaceAll("NONCE_VALUE", nonce)
      .replace("CLIENT_VALUE", client)
      .replace("CHALLENGE_VALUE", await digest(challenge));
    return respond(text, 200, {
      "Content-Type": "text/html; charset=utf-8",
      "Set-Cookie": sessionCookie(challengeName, challenge, 600),
      "Cross-Origin-Opener-Policy": "same-origin-allow-popups",
      "Referrer-Policy": "strict-origin-when-cross-origin",
      "Content-Security-Policy": `default-src 'none'; script-src 'nonce-${nonce}' https://accounts.google.com/gsi/client; frame-src https://accounts.google.com/gsi/; connect-src 'self' https://accounts.google.com/gsi/; style-src 'unsafe-inline' https://accounts.google.com/gsi/style; img-src data: https://accounts.google.com; base-uri 'none'; form-action 'self'; frame-ancestors 'none'`,
    });
  }
  if (!expires) {
    if (!post && path === "/admin/members")
      return respond(null, 303, { Location: "/admin/" });
    return json({ error: "unauthorized" }, 401);
  }
  if (path === "/admin/members" || path === "/admin/accounts") {
    if (!manager) return respond(null, 403);
    if (path === "/admin/members")
      return post
        ? respond(null, 405)
        : html(
            members
              .replace("NONCE_VALUE", nonce)
              .replace(
                "SESSION_TTL",
                String(Math.max(0, expires - Date.now())),
              ),
          );
    let input = null;
    if (post) {
      if (request.headers.get("Content-Type") !== "application/json")
        return respond(null, 415);
      input = await request.json().catch(() => null);
      if (!["add", "remove", "configure", "owner"].includes(input?.action))
        return respond(null, 400);
      if (input.action === "configure") {
        if (!validClient(input.client)) return respond(null, 400);
      } else {
        input.email = address(input.email);
        if (!input.email) return respond(null, 400);
      }
    }
    const result = await db.manage(hash, input);
    return result ? json(result) : respond(null, 403);
  }
  const days = Number(url.searchParams.get("days") || 28),
    locale = url.searchParams.get("lang") || "all";
  if (
    ![1, 7, 28, 90].includes(days) ||
    !["all", "zh", "id", "en"].includes(locale)
  )
    return respond(null, 400);
  if (!post && path === "/admin/session") return respond(null, 204);
  if (!post && path === "/admin/stats")
    return json(await db.stats(days, locale));
  if (!post && path === "/admin/editorial") {
    const result = await db.editorial();
    return json({
      ...result,
      priceStatus: configured(env) ? result.priceStatus : "unconfigured",
      searchReady: !!env.GSC_SERVICE_ACCOUNT,
    });
  }
  if (!post && path === "/admin/search") {
    try {
      return json(await searchReport(env, days));
    } catch {
      return json({ state: "failed" }, 502);
    }
  }
  if (post && path === "/admin/geo") {
    if (request.headers.get("content-type") !== "application/json")
      return respond(null, 415);
    const row = await request.json().catch(() => null);
    if (
      !row ||
      !["ChatGPT", "Gemini"].includes(row.engine) ||
      !Number.isInteger(row.question) ||
      row.question < 0 ||
      row.question >= 5 ||
      (row.remove === true
        ? !/^\d{4}-\d{2}-\d{2}$/.test(row.day)
        : row.remove !== undefined ||
          typeof row.mentioned !== "boolean" ||
          typeof row.cited !== "boolean")
    )
      return respond(null, 400);
    await db.observe(row);
    return respond(null, 204);
  }
  return respond(null, 404);
}
