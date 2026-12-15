import { allPages } from "../src/site/routes.ts";

const pages = new Set(allPages.map((p) => p.id || p.page));
const sources = new Set([
  "direct",
  "internal",
  "google",
  "search",
  "social",
  "chatgpt",
  "gemini",
  "perplexity",
  "other",
]);
const actions = new Set(["sales", "service", "director", "tiktok", "shopee"]);
export const dayAt = (offset = 0, now = Date.now()) =>
  new Date(now + 7 * 3600000 + offset * 86400000).toISOString().slice(0, 10);

export function parseEvent(path) {
  // Older cached pages still use the original endpoint.
  const old =
    /^\/api\/events\/purchase-whatsapp\/(es48a|es48b)\/(id|zh|en)$/.exec(path);
  if (old) return [old[1], old[2], "sales", "none"];
  const match =
    /^\/api\/events\/site\/([a-z0-9-]+)\/(id|zh|en)\/([a-z]+)\/([a-z]+)$/.exec(
      path,
    );
  if (!match) return;
  const [, page, locale, kind, source] = match;
  if (!pages.has(page)) return;
  if (
    kind === "view"
      ? sources.has(source)
      : actions.has(kind) && source === "none"
  )
    return [page, locale, kind, source];
}

export function init(sql) {
  sql.exec(`CREATE TABLE IF NOT EXISTS site_counts (
    day TEXT, page TEXT, locale TEXT, kind TEXT, source TEXT, n INTEGER NOT NULL,
    PRIMARY KEY(day,page,locale,kind,source))`);
  sql.exec(
    "CREATE TABLE IF NOT EXISTS sessions (hash TEXT PRIMARY KEY, expires INTEGER NOT NULL)",
  );
  sql.exec(`CREATE TABLE IF NOT EXISTS observations (
    day TEXT, engine TEXT, question INTEGER, mentioned INTEGER, cited INTEGER,
    PRIMARY KEY(day,engine,question))`);
}

export function count(sql, page, locale, kind, source) {
  const day = dayAt();
  // Keep one authoritative counter for sales, including historical records.
  if (kind === "sales") {
    sql.exec(
      `INSERT INTO daily_clicks (day,model,locale,clicks) VALUES (?,?,?,1)
        ON CONFLICT(day,model,locale) DO UPDATE SET clicks=clicks+1`,
      day,
      page,
      locale,
    );
  } else {
    sql.exec(
      `INSERT INTO site_counts VALUES (?,?,?,?,?,1)
        ON CONFLICT(day,page,locale,kind,source) DO UPDATE SET n=n+1`,
      day,
      page,
      locale,
      kind,
      source,
    );
  }
}

export function report(sql, days, locale) {
  const now = Date.now(),
    start = dayAt(1 - days, now),
    end = dayAt(0, now);
  const rows = (query, ...args) => sql.exec(query, ...args).toArray();
  const filter = locale === "all" ? "" : " AND locale=?";
  const args = locale === "all" ? [start, end] : [start, end, locale];
  const events = `(SELECT day,page,locale,kind,source,n FROM site_counts WHERE day BETWEEN ? AND ? ${filter}
    UNION ALL SELECT day,model,locale,'sales','none',clicks FROM daily_clicks WHERE day BETWEEN ? AND ? ${filter})`;
  const group = (key) =>
    rows(
      `SELECT ${key},kind,SUM(n) AS n FROM ${events} GROUP BY ${key},kind ORDER BY n DESC`,
      ...args,
      ...args,
    );
  return {
    start,
    end,
    days,
    locale,
    first: rows("SELECT min(day) AS day FROM site_counts WHERE kind='view'")[0]
      .day,
    firstSale: rows("SELECT min(day) AS day FROM daily_clicks")[0].day,
    byDay: group("day"),
    byPage: group("page"),
    byLanguage: group("locale"),
    sources: rows(
      `SELECT source,SUM(n) AS n FROM site_counts WHERE day BETWEEN ? AND ? ${filter} AND kind='view' AND source!='internal' GROUP BY source ORDER BY n DESC`,
      ...args,
    ),
    samples: rows(
      "SELECT * FROM observations WHERE day BETWEEN ? AND ? ORDER BY day DESC,engine,question",
      start,
      end,
    ),
  };
}
