import assert from "node:assert/strict";
import { test } from "node:test";
import { renderPage } from "../src/render.tsx";
import { allPages } from "../src/site/routes.ts";

test("every approved page renders crawlable content and real links", async () => {
  for (const page of allPages) {
    const html = await renderPage(page);
    assert.match(html, /<h1[\s>]/, JSON.stringify(page));
    assert.match(html, /https:\/\/shopee.co.id\/soocool.mall/);
    assert.match(html, /https:\/\/www.instagram.com\/soocool.indonesia/);
    assert.doesNotMatch(html, /#\/(?:zh|en|id)\//);
    assert.doesNotMatch(
      html,
      /原型说明|待补资料|19款设备|网站语言\s*3|来源：Shopee/,
    );
    if (page.page === "product")
      assert.match(
        html,
        new RegExp(page.id === "es12b" ? "ES-12B" : "product-detail-top"),
      );
  }
});
test("home preserves ice first, three models, and no fabricated buyer quotes", async () => {
  const html = await renderPage({ locale: "zh", page: "home", id: "" });
  assert.match(html, /随时有冰用/);
  assert.match(html, /ice-scene hero-ice/);
  assert.match(html, /ES-12B/);
  assert.match(html, /ES-48B/);
  assert.match(html, /ES-200F/);
  assert.equal((html.match(/ice-scene-canvas/g) || []).length, 1);
  assert.ok(html.indexOf("hero-ice") < html.indexOf("hero-carousel"));
  assert.doesNotMatch(html, /Joko|Maria|David|Rp\s*[\d.,]+/);
});

test("footer and contact card distinguish purchasing from after-sales in every language", async () => {
  for (const [locale, sales, service] of [
    ["zh", "采购热线", "售后专员"],
    ["en", "Purchasing hotline", "After-sales specialist"],
    ["id", "Hotline pembelian", "Spesialis purnajual"],
  ] as const) {
    const html = await renderPage({ locale, page: "contact", id: "" });
    const footer = html.slice(html.indexOf("<footer"));
    const card = html.slice(html.indexOf('class="contact-card"'), html.indexOf('class="plain-contact"'));
    for (const section of [footer, card]) {
      assert.ok(section.includes(sales + " · WhatsApp"));
      assert.ok(section.includes(service + " · WhatsApp"));
      assert.match(section, /data-action="wa"[^>]*>[^<]*0852-8100-8881/);
      assert.match(section, /data-action="service-wa"[^>]*>[^<]*0852-1003-2851/);
    }
  }
});

test("café sizing advice, calculator and selection guide work from the static page", async () => {
  for (const locale of ["id", "en", "zh"] as const) {
    const prefix = locale === "id" ? "" : "/" + locale;
    const html = await renderPage({ locale, page: "solutions", id: "" });
    assert.ok(/<h2>[^<]*200[^<]*<\/h2>/.test(html));
    assert.match(html, /30\s*(kg|公斤)/);
    assert.ok(html.indexOf('class="calc-box"') < html.indexOf('class="cards three"'));
    assert.ok(html.includes('href="' + prefix + '/ice-maker-guide/"'));
    assert.ok(html.includes('href="' + prefix + '/products/es-48b/"'));
    const guide = await renderPage({ locale, page: "ice-maker-guide", id: "" });
    assert.ok(guide.includes('class="guide-block"'));
    assert.ok(guide.includes('href="' + prefix + '/solutions/"'));
  }
});

test("standalone selection guide exposes chapter links and return links before JavaScript runs", async () => {
  for (const locale of ["id", "en", "zh"] as const) {
    const prefix = locale === "id" ? "" : "/" + locale;
    const guide = await renderPage({ locale, page: "ice-maker-guide", id: "" });
    const main = guide.slice(guide.indexOf("<main"), guide.indexOf("</main>"));
    assert.equal((main.match(/data-guide-return /g) ?? []).length, 2);
    assert.ok(main.includes('href="' + prefix + '/resources/"'));
    for (const chapter of ["daily-demand", "peak-storage", "installation", "purchasing"]) {
      assert.ok(main.includes('href="#' + chapter + '"'));
      assert.ok(main.includes('id="' + chapter + '"'));
    }
  }
});

test("ES-48 pages link to their sibling in the current language with crawlable buying advice", async () => {
  for (const locale of ["id", "en", "zh"] as const) {
    const prefix = locale === "id" ? "" : "/" + locale;
    for (const [id, other] of [["es48a", "es-48b"], ["es48b", "es-48a"]]) {
      const html = await renderPage({ locale, page: "product", id });
      const section = html.match(/<section class="guide-block model-comparison">([\s\S]*?)<\/section>/)?.[1];
      assert.ok(section);
      assert.ok(section.includes('href="' + prefix + '/products/' + other + '/"'));
      for (const number of ["388", "446", "58", "15", "21"]) assert.ok(section.includes(number));
    }
    assert.ok(!(await renderPage({locale,page:"product",id:"es12b"})).includes("model-comparison"));
  }
});
