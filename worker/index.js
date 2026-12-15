import {
  clientId,
  initIdentity,
  issueGoogle,
  manage,
  memberInfo,
} from "./identity.js";
import {
  configured,
  visiblePrices,
  scheduledUpdate,
  review,
} from "./updates.js";
import { DurableObject } from "cloudflare:workers";
import { init, count, report, parseEvent, dayAt } from "./metrics.js";
import { admin } from "./admin.js";
import login from "./login.html";
import google from "./google.html";
import members from "./members.html";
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
    initIdentity(this.sql);
  }
  savePrices(data) {
    return this.ctx.storage.put("prices", data);
  }
  async publicPrices() {
    return visiblePrices(await this.ctx.storage.get("prices"));
  }
  readReview() {
    return this.ctx.storage.get("weekly");
  }
  reportReview(search = []) {
    const first = this.sql
      .exec(
        "SELECT MIN(day) AS day FROM site_counts WHERE locale='id' AND kind='view'",
      )
      .toArray()[0].day;
    const rows = this.sql
      .exec(
        `SELECT day,page,'view' AS kind,SUM(n) AS n FROM site_counts WHERE locale='id' AND kind='view' AND day BETWEEN ? AND ? GROUP BY day,page
      UNION ALL SELECT day,model,'sales',clicks FROM daily_clicks WHERE locale='id' AND day BETWEEN ? AND ?`,
        dayAt(-56),
        dayAt(-1),
        dayAt(-56),
        dayAt(-1),
      )
      .toArray();
    return review(rows, first, Date.now(), search);
  }
  updateReview(status, search) {
    return this.ctx.storage.put("weekly", {
      ...this.reportReview(search),
      status,
    });
  }
  async editorial() {
    const last = await this.readReview();
    const prices = await this.ctx.storage.get("prices");
    return {
      report: last || this.reportReview(),
      saved: !!last,
      priceStatus: prices?.day === dayAt() ? prices.state : "pending",
      count: Object.keys(visiblePrices(prices)).length,
    };
  }
  record(model, locale, kind = "sales", source = "none") {
    count(this.sql, model, locale, kind, source);
  }
  clientId() {
    return clientId(this.sql);
  }
  manage(hash, input) {
    return this.ctx.storage.transactionSync(() =>
      manage(this.sql, hash, input),
    );
  }
  issueGoogle(input) {
    return this.ctx.storage.transactionSync(() => issueGoogle(this.sql, input));
  }
  issue(hash, expires) {
    this.sql.exec("DELETE FROM sessions WHERE expires<=?", Date.now());
    this.sql.exec("INSERT INTO sessions VALUES (?,?)", hash, expires);
  }
  session(hash, logout) {
    if (logout) {
      this.sql.exec("DELETE FROM sessions WHERE hash=?", hash);
      this.sql.exec("DELETE FROM google_sessions WHERE hash=?", hash);
      return false;
    }
    const recovery = this.sql
      .exec(
        "SELECT expires FROM sessions WHERE hash=? AND expires>?",
        hash,
        Date.now(),
      )
      .toArray()[0];
    if (recovery) return recovery.expires;
    return memberInfo(this.sql, hash) || false;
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
  async scheduled(_event, env) {
    await scheduledUpdate(env);
  },
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/prices") {
      if (request.method !== "GET") return new Response(null, { status: 405 });
      try {
        const prices = configured(env)
          ? await env.PURCHASE_CLICKS.getByName("purchasing").publicPrices()
          : {};
        return Response.json(prices, {
          headers: { "Cache-Control": "no-store" },
        });
      } catch {
        return Response.json(
          {},
          { status: 503, headers: { "Cache-Control": "no-store" } },
        );
      }
    }
    if (url.pathname === "/admin" || url.pathname.startsWith("/admin/")) {
      try {
        return await admin(request, env, url, {
          login,
          dashboard,
          google,
          members,
        });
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
