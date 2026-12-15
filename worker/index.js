import { DurableObject } from "cloudflare:workers";
import { init, count, report, parseEvent, dayAt } from "./metrics.js";
import { admin } from "./admin.js";
import login from "./login.html";
import dashboard from "./dashboard.html";

export class PurchaseClickCounter extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS daily_clicks (
      day TEXT NOT NULL, model TEXT NOT NULL, locale TEXT NOT NULL,
      clicks INTEGER NOT NULL, PRIMARY KEY (day, model, locale)
    )`);
    init(this.sql);
  }
  record(model, locale, kind = "sales", source = "none") {
    count(this.sql, model, locale, kind, source);
  }
  issue(hash, expires) {
    this.sql.exec("DELETE FROM sessions WHERE expires<=?", Date.now());
    this.sql.exec("INSERT INTO sessions VALUES (?,?)", hash, expires);
  }
  session(hash, logout) {
    if (logout) {
      this.sql.exec("DELETE FROM sessions WHERE hash=?", hash);
      return false;
    }
    return (
      this.sql
        .exec(
          "SELECT expires FROM sessions WHERE hash=? AND expires>?",
          hash,
          Date.now(),
        )
        .toArray()[0]?.expires || 0
    );
  }
  stats(days, locale) {
    return report(this.sql, days, locale);
  }
  observe({ engine, question, mentioned, cited, remove, day }) {
    if (remove)
      this.sql.exec(
        "DELETE FROM observations WHERE day=? AND engine=? AND question=?",
        day,
        engine,
        question,
      );
    else
      this.sql.exec(
        "INSERT OR REPLACE INTO observations VALUES (?,?,?,?,?)",
        dayAt(),
        engine,
        question,
        +mentioned,
        +cited,
      );
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/admin" || url.pathname.startsWith("/admin/")) {
      try {
        return await admin(request, env, url, { login, dashboard });
      } catch {
        console.error("Admin request failed");
        return new Response("服务暂不可用，请稍后重试。", {
          status: 503,
          headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
        });
      }
    }
    if (!url.pathname.startsWith("/api/events/"))
      return env.ASSETS.fetch(request);
    const event = parseEvent(url.pathname);
    if (!event) return new Response(null, { status: 404 });
    if (request.method !== "POST")
      return new Response(null, { status: 405, headers: { Allow: "POST" } });
    if (
      request.headers.get("Origin") !== url.origin ||
      (request.headers.get("Sec-Fetch-Site") || "same-origin") !== "same-origin"
    )
      return new Response(null, { status: 403 });
    if (request.body && request.headers.get("Content-Length") !== "0")
      return new Response(null, { status: 400 });
    await env.PURCHASE_CLICKS.getByName("purchasing").record(...event);
    return new Response(null, {
      status: 204,
      headers: { "Cache-Control": "no-store" },
    });
  },
};
