import { products } from "../src/site/routes.ts";
import { topics } from "../src/site/knowledge/topics.js";
import { mergePrices, todayWib } from "../src/site/tools/prices.js";
import { dayAt } from "./metrics.js";
import { searchReport } from "./search.js";

// Each configured HTTPS source is a store-scoped export. Unverified raw product pages,
// variant price ranges, coupons and merchant credentials must never reach the client.
export function configured(env) {
  return Boolean(env.SHOPEE_PRICE_SOURCE && env.TIKTOK_PRICE_SOURCE);
}
async function readFeed(config) {
  const { url, shop, token } = JSON.parse(config);
  const endpoint = new URL(url);
  if (
    endpoint.protocol !== "https:" ||
    endpoint.username ||
    endpoint.password ||
    !shop ||
    !token
  )
    throw Error("Invalid price source");
  const r = await fetch(endpoint, {
    headers: { Authorization: "Bearer " + token, Accept: "application/json" },
    redirect: "error",
    signal: AbortSignal.timeout(8000),
  });
  if (!r.ok || !r.headers.get("Content-Type")?.includes("application/json"))
    throw Error("Price feed unavailable");
  const feed = await r.json();
  if (
    feed.shop !== shop ||
    !Array.isArray(feed.items) ||
    feed.items.length > 500
  )
    throw Error("Unexpected store");
  return feed;
}
export async function collectPrices(env) {
  const day = todayWib();
  if (!configured(env)) return { day, state: "unconfigured", prices: {} };
  try {
    const [shopee, tiktok] = await Promise.all([
      readFeed(env.SHOPEE_PRICE_SOURCE),
      readFeed(env.TIKTOK_PRICE_SOURCE),
    ]);
    const prices = mergePrices(products, { shopee, tiktok }, day);
    return {
      day,
      state: Object.keys(prices).length ? "ready" : "missing",
      prices,
    };
  } catch {
    return { day, state: "failed", prices: {} };
  }
}
export function visiblePrices(result) {
  return result?.day === todayWib() && result.state === "ready"
    ? result.prices
    : {};
}

// Compare only completed WIB days. Minimum traffic and relative changes are editorial
// review thresholds. Nothing here automatically publishes a recommendation.
export function review(rows, first, now = Date.now(), search = []) {
  const span = {
    start: dayAt(-56, now),
    mid: dayAt(-28, now),
    end: dayAt(-1, now),
  };
  const ready = !!first && first <= span.start;
  const advice = [];
  if (ready)
    for (const p of products) {
      const stats = [0, 1].map((period) => {
        const group = rows.filter(
          (x) =>
            x.page === p.id &&
            x.day >= span.start &&
            x.day <= span.end &&
            Number(x.day >= span.mid) === period,
        );
        const total = (k) =>
          group.filter((x) => x.kind === k).reduce((s, x) => s + x.n, 0);
        return { views: total("view"), clicks: total("sales") };
      });
      const [a, b] = stats;
      if (
        Math.min(a.views, b.views) < 100 ||
        a.clicks < 5 ||
        b.clicks / b.views > (0.7 * a.clicks) / a.views
      )
        continue;
      const related = topics.filter((x) => x[1].split(" ").includes(p.id));
      const topic = related[0] || topics.find((x) => x[0] === "quote-items");
      const previous = topic[7];
      const addition = `Untuk ${p.code}, cocokkan kebutuhan harian dengan produksi nominal ${p.production} kg per 24 jam. Bandingkan pengambilan saat jam sibuk dengan kapasitas bak ${p.storage} kg. Sampaikan kota dan jumlah unit saat meminta penawaran.`;
      advice.push({
        model: p.code,
        ...{ stats },
        slug: topic[0],
        title: topic[2],
        previous,
        addition,
      });
    }
  return { span, first, ready, advice, search };
}
export function searchChanges(past, recent) {
  const changes = [];
  for (const item of recent) {
    const [page, query] = item.keys;
    if (
      !page.startsWith("https://escool.id/") ||
      /soo\s*cool|escool/i.test(query)
    )
      continue;
    const other = past.find((r) => r.keys[0] === page && r.keys[1] === query);
    if (
      other &&
      Math.min(item.impressions, other.impressions) >= 100 &&
      other.clicks >= 5 &&
      Math.abs(item.position - other.position) <= 2 &&
      item.ctr < 0.7 * other.ctr
    )
      changes.push({ page, query, before: other.ctr, after: item.ctr });
  }
  return changes.slice(0, 10);
}
export async function scheduledUpdate(env) {
  const db = env.PURCHASE_CLICKS.getByName("purchasing");
  const prices = await collectPrices(env);
  await db.savePrices(prices);
  const last = await db.readReview();
  if (last?.span?.end && last.span.end > dayAt(-8)) return;
  let search = [],
    status = "unconfigured";
  if (env.GSC_SERVICE_ACCOUNT) {
    try {
      const result = await searchReport(env, 28, true);
      search = searchChanges(result.previous, result.current);
      status = "connected";
    } catch {
      status = "failed";
    }
  }
  await db.updateReview(status, search);
}
