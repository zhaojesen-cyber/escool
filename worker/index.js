import { DurableObject } from "cloudflare:workers";

export class PurchaseClickCounter extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS daily_clicks (
      day TEXT NOT NULL, model TEXT NOT NULL, locale TEXT NOT NULL,
      clicks INTEGER NOT NULL, PRIMARY KEY (day, model, locale)
    )`);
  }

  record(model, locale) {
    // Group by the Indonesian team's business day (WIB, UTC+7).
    const day = new Date(Date.now() + 7 * 60 * 60 * 1000).toISOString().slice(0, 10);
    this.sql.exec(`INSERT INTO daily_clicks (day, model, locale, clicks) VALUES (?, ?, ?, 1)
      ON CONFLICT(day, model, locale) DO UPDATE SET clicks = clicks + 1`, day, model, locale);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const event = /^\/api\/events\/purchase-whatsapp\/(es48a|es48b)\/(id|en|zh)$/.exec(url.pathname);
    if (!event) return env.ASSETS.fetch(request);
    if (request.method !== "POST") return new Response(null, { status: 405, headers: { Allow: "POST" } });
    if (request.headers.get("Origin") !== url.origin) return new Response(null, { status: 403 });
    await env.PURCHASE_CLICKS.getByName("purchasing").record(event[1], event[2]);
    return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
  },
};
