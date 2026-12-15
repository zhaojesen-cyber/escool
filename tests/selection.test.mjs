import assert from "node:assert/strict";
import { test } from "node:test";
import { products } from "../src/site/routes.ts";
import { defaults } from "../src/site/tools/selector.js";
import { cost, demand, select, machineSize } from "../src/site/tools/rules.js";
import { mergePrices, todayWib } from "../src/site/tools/prices.js";
import {
  collectPrices,
  visiblePrices,
  review,
  searchChanges,
  scheduledUpdate,
} from "../worker/updates.js";
import { sets } from "../src/site/knowledge/hub.js";
import { renderPage } from "../src/render.tsx";

test("bottled supply and peak sizing use catalogue limits, not guaranteed output", () => {
  const v = { ...defaults(), water: "bottle" };
  const r = select(products, v);
  assert.deepEqual(r.need, { daily: 37.5, peak: 12 });
  assert.deepEqual(
    r.possible.map((x) => x.p.id),
    ["es48a", "es48b"],
  );
  const busy = select(products, { ...v, cups: 500, peak: 120 });
  assert.deepEqual(busy.need, { daily: 93.75, peak: 18 });
  assert.equal(busy.possible.length, 1);
  assert.equal(busy.possible[0].p.id, "es48b");
  assert.ok(busy.possible[0].flags.includes("output"));
  assert.ok(
    busy.rejected.find((x) => x.p.id === "es48a").reasons.includes("capacity"),
  );
  assert.deepEqual(demand({ ...v, cups: 100, peak: null }), {
    daily: 18.75,
    peak: null,
  });
  assert.equal(select(products, { ...v, width: 380 }).possible.length, 0);
  assert.equal(
    select(products, { ...v, peak: 180 }).possible[0].flags.includes("storage"),
    true,
  );
  for (const invalid of [
    { peak: 201 },
    { peak: 0 },
    { cups: 1.2 },
    { grams: 0 },
    { margin: null },
    { width: -1 },
    { budget: 0 },
    { mode: "kg", daily: NaN },
  ])
    assert.equal(select(products, { ...v, ...invalid }), null);
});
test("home, unknown sizes, split assemblies and budget limits", () => {
  const v = { ...defaults("home"), daily: 12, water: "pump", budget: 1000 };
  const r = select(products, v);
  assert.deepEqual(
    r.possible.map((x) => x.p.id),
    ["es20f"],
  );
  assert.ok(r.possible[0].flags.includes("price"));
  assert.equal(
    select(products, v, { es20f: { amount: 1100 } }).possible.length,
    0,
  );
  assert.equal(
    machineSize(products.find((p) => p.id === "es200fa")).split,
    true,
  );
  const large = select(products, {
    mode: "kg",
    daily: 790,
    width: 800,
    depth: 900,
    height: 1800,
  });
  assert.ok(large.possible[0].flags.includes("size"));
  assert.equal(select(products, { mode: "kg", daily: 30, hour: 31 }), null);
});
test("cash flows, metered costs, shortfalls, losses and payback beyond chart", () => {
  const p = products.find((x) => x.id === "es48a");
  const v = {
    use: 93.75,
    replace: 80,
    unit: 1000,
    days: 25,
    investment: 12000000,
    upkeep: 125000,
    utilities: 375000,
  };
  const r = cost(v, p);
  assert.deepEqual(r, {
    buy: 2343750,
    remaining: 343750,
    own: 843750,
    saving: 1500000,
    months: 8,
    net: 42000000,
  });
  assert.deepEqual(
    cost(
      {
        ...v,
        meter: true,
        kwh: 200,
        tariff: 1500,
        m3: 5,
        waterRate: 15000,
        utilities: 1,
      },
      p,
    ),
    r,
  );
  assert.equal(cost({ ...v, replace: 81 }, p).error, "capacity");
  assert.equal(cost({ ...v, utilities: 1875000 }).months, null);
  assert.equal(cost({ ...v, utilities: 2000000 }).months, null);
  assert.equal(cost({ ...v, investment: 60000000 }).months, 40);
  for (const invalid of [
    { upkeep: null },
    { replace: 100 },
    { unit: -1 },
    { days: 32 },
    { meter: true },
    { days: 20.5 },
    { investment: NaN },
  ])
    assert.equal(cost({ ...v, ...invalid }).error, "invalid");
});
const day = todayWib();
const row = {
  model: "ES-48A",
  variant: "standard",
  quantity: 1,
  priceType: "public-current",
  available: true,
  currency: "IDR",
  sku: "a",
  amount: 1000,
};
const feed = (platform, x = {}) => ({
  date: day,
  shop: "test",
  platform,
  items: [{ ...row, ...x }],
});
test("matching both stores requires one fresh public standard unit each", () => {
  const shopee = feed("shopee"),
    tiktok = feed("tiktok", { amount: 1001 });
  assert.deepEqual(mergePrices(products, { shopee, tiktok }), {
    es48a: { amount: 1001, date: day },
  });
  for (const other of [
    null,
    shopee,
    { ...tiktok, date: "2025-01-01" },
    { ...tiktok, items: [row, row] },
    ...[
      { quantity: 2 },
      { variant: "custom" },
      { amount: 0 },
      { currency: "USD" },
      { model: "ES-48B" },
      { priceType: "coupon" },
      { available: false },
    ].map((x) => feed("tiktok", x)),
  ])
    assert.deepEqual(mergePrices(products, { shopee, tiktok: other }), {});
  assert.deepEqual(
    visiblePrices({ state: "ready", prices: { es48a: 1 }, day: "2020-01-01" }),
    {},
  );
});
test("price jobs fail closed on wrong shop and expired source", async (t) => {
  const cfg = (platform) =>
    JSON.stringify({
      shop: "test",
      token: "stub",
      url: "https://" + platform + ".invalid/",
    });
  const env = {
    SHOPEE_PRICE_SOURCE: cfg("shopee"),
    TIKTOK_PRICE_SOURCE: cfg("tiktok"),
  };
  let mode = "ok";
  t.mock.method(globalThis, "fetch", async (url) => {
    if (mode === "bad") throw Error("timeout");
    return Response.json({
      ...feed(url.hostname.split(".")[0]),
      shop: mode === "ok" ? "test" : "other",
    });
  });
  assert.equal((await collectPrices({})).state, "unconfigured");
  assert.equal((await collectPrices(env)).prices.es48a.amount, 1000);
  for (mode of ["wrong", "bad"])
    assert.deepEqual((await collectPrices(env)).prices, {});
});
test("weekly review requires sufficient observations and does not publish drafts", async () => {
  const rows = [
    ["2026-11-01", 110, 10],
    ["2026-12-01", 120, 4],
  ].flatMap(([day, views, sales]) => [
    { day, page: "es48b", kind: "view", n: views },
    { day, page: "es48b", kind: "sales", n: sales },
  ]);
  const now = Date.parse("2026-12-15T00:00:00Z");
  assert.deepEqual(review(rows, "2026-11-01", now).advice, []);
  const { advice } = review(rows, "2026-10-10", now);
  assert.equal(advice.length, 1);
  assert.match(advice[0].addition, /ES-48B.*80-100.*21 kg/);
  const hit = {
    keys: ["https://escool.id/solutions/", "mesin es"],
    impressions: 150,
    clicks: 10,
    position: 5,
    ctr: 0.067,
  };
  assert.equal(searchChanges([hit], [{ ...hit, ctr: 0.02 }]).length, 1);
  assert.equal(
    searchChanges([hit], [{ ...hit, ctr: 0.02, position: 9 }]).length,
    0,
  );
  let last = null,
    reviewCount = 0;
  const db = {
    savePrices() {},
    readReview() {
      return last;
    },
    updateReview() {
      last = review([], null);
      reviewCount++;
    },
  };
  const env = {
    PURCHASE_CLICKS: {
      getByName() {
        return db;
      },
    },
  };
  await scheduledUpdate(env);
  await scheduledUpdate(env);
  assert.equal(reviewCount, 1);
});
test("30 identifiable, translated answers and correct models are rendered without JavaScript", () => {
  const topics = sets.flatMap((s) => s.items);
  assert.deepEqual(
    sets.map((s) => s.items.length),
    [8, 7, 5, 4, 3, 3],
  );
  assert.equal(new Set(topics.map((x) => x[0])).size, 30);
  for (const [i, locale] of ["zh", "en", "id"].entries()) {
    const html = renderPage({ locale, page: "resources", id: "" });
    assert.equal(new Set(topics.map((x) => x[2 + 2 * i])).size, 30);
    for (const item of topics) {
      assert.equal(item.length, 8);
      assert.ok(html.includes('id="' + item[0] + '"'));
      assert.ok(html.includes(item[3 + i * 2]));
      if (item[1])
        for (const id of item[1].split(" "))
          assert.ok(products.some((p) => p.id === id));
    }
    assert.match(html, /93[.,]75 kg/);
  }
});
