# SOOCOOL official website

Production implementation of the approved SOOCOOL website: light blue appliance-brand design, first-screen interactive ice cubes, home/commercial/modular carousel, validated model catalogue, model comparison, ice-demand calculator, complete guides, quotation enquiries, Shopee/TikTok Shop and four social channels.

## Run and verify

Use Node 22 (minimum 20.19) and npm:

```sh
npm ci
npm run dev
npm run check
npm run preview
```

`npm run check` runs lint, TypeScript, routing/content/SEO tests, the production build, and checks every generated page and internal asset/link. Builds create 84 crawlable locale/page/product URLs, a real 404 document, sitemap, robots, redirects and security headers. Indonesian uses `/`, English `/en/`, Chinese `/zh/`. Existing `/id/` and `/id/products/es-12b/` links redirect to their canonical destinations. Previous `#/zh/home` prototype links migrate on the client.

## Structure and maintenance

- `src/catalogue/products.json`: validated public models and specifications; static pages contain no prices. Optional reference prices are loaded from a separate daily feed. Some original source photos are shared by the same series and the pages label them accordingly.
- `src/site/pages/`: approved page templates by page. Templates consume explicit locale-aware helpers; static generation and client rendering share them.
- `src/site/approved-site.js`: shared layout, product UI, localized content helpers, modal forms and scoped browser event lifecycle.
- `src/site/browser-state.ts`: validated cross-page category/scenario choices and session-scoped comparison selection.
- `src/site/ice-scene.js`: proportional particle ice cubes, pointer follow, reduced-motion support and observer cleanup.
- `src/site/guides.js`: complete Chinese, English and Indonesian practical guides.
- `src/site/routes.ts`, `seo.ts`: typed routes and metadata/structured data.
- `src/App.tsx`: React shell and effect cleanup for the approved HTML renderer. React owns the shell; the interactive module owns its contained DOM. This is a static build, not a concurrent server-rendering service.
- `scripts/generate-static.tsx`, `verify-dist.ts`: production output and complete link validation.
- `public/assets`, `public/documents`: product/factory images and three downloadable catalogues.

Shop/social contacts and the approved buyer-rating snapshots are maintained in `approved-site.js` (`STORE_LINKS`, `SOCIAL_LINKS`, `CONTACT`, `BUYER_RATINGS`). Buyer scores are manually verified platform snapshots, not a live API; do not invent quotes or increase ratings without new evidence. No private price sheet or channel-pricing data is stored in this repository.

After updating products, also update the three catalogues in `public/documents/` using the same validated public data. Run `npm run check` and inspect desktop/mobile pages before deploying. Public photos use same-series labels where a unique model photo was not supplied.

## Enquiries and privacy

Forms validate name, location, email/international phone, requirements and consent. They open an editable WhatsApp/email message for the visitor to confirm and send. No enquiries or orders are saved by this site, and there is no simulated submission success. The root URL always opens in Indonesian, including after previous language choices; English and Chinese have explicit paths. Selected comparison model IDs are kept in session storage for cross-page comparison. There is no database or secret required to render the website. Platform access credentials belong in the hosting platform, never this repository.

## Cloudflare deployment

The live site uses the existing Cloudflare `escool` Worker, with `escool.id` and the existing GitHub integration preserved. On 2026-10-10 its build command was updated and the approved redesign was deployed and verified. Git integration settings:

- Repository: `zhaojesen-cyber/escool`
- Production branch: `master`
- Install: `npm ci`
- Build: `npm run check`
- Output: `dist`
- Build environment: `NODE_VERSION=22`, `SITE_URL=https://escool.id`

Workers Builds uses deployment command `npx wrangler deploy`; `wrangler.jsonc` serves the generated static assets. Node 22 is selected by `.nvmrc`. `SITE_URL` defaults to `https://escool.id` when no build environment override is configured. Every push to `master` triggers a build and deployment; keep the build command as `npm run check` so failed verification prevents publishing. Hosting-side Git connection configuration is managed in Cloudflare, separately from this repository.

GitHub Actions `.github/workflows/ci.yml` verifies changes on master and pull requests and retains a build artifact. A failed check stops the Cloudflare build when its build command is `npm run check`.

The `SITE_URL` build environment controls canonical URLs and sitemap. `_headers` sets a restrictive content policy and frame protection; `_redirects` preserves old URLs. A root `404.html` prevents unknown URLs from returning homepage HTML.

Docker alternative:

```sh
docker build -t soocool-web .
docker run --rm -p 8080:80 soocool-web
```

HTTPS is terminated by Cloudflare or an upstream proxy. Container logs go to stdout/stderr. Docker configuration is provided; verify the container in an environment with Docker installed.

## Private operations dashboard (Cloudflare Worker)

The production entry is `/admin/`. It has no site navigation or sitemap entry. Worker routing protects both the HTML and every data request on the exact configured origin. No admin page or data is bundled into the public Vite build. Static-only Docker hosting has no dashboard or site-wide analytics backend.

- Google Identity Services is the default sign-in once a Web client is configured. Create a dedicated Google Auth Platform Web client with JavaScript origin `https://escool.id` and the popup flow. Only the public client ID is used. Do not supply an OAuth client secret. Google sign-in and the optional Search Console service account are independent.
- Sign in with the private recovery key at `/admin/recovery`. Open **管理员设置** at `/admin/members` to set the first owner, configure the client and add Google users. Changing the client revokes all Google sessions. No email is sent. Use the exact primary Gmail or Google Workspace address. The owner can manage ordinary members and cannot remove the sole owner. Ordinary admins can use the dashboard including export and AI observations, but cannot access membership settings. Removal revokes every session for that address. Adding members does not give access to the hosting account or Google Cloud.
- The Worker verifies Google signatures and claims, binds the signed nonce to a browser cookie, rejects replay, and pins the first verified Google subject to the approved email. No Google tokens are stored. The member list, subject bindings and last sign-in stay in the private Durable Object. The recovery page and authenticated HTML never load external scripts. Run `node scripts/check-admin-storage.mjs` with Node 22.13+ for local SQLite permission tests. If the Web client setup is incomplete or incorrect, use the separate recovery URL. Never share the recovery key with staff.
- Use one randomly generated 32-byte admin key encoded as 64 lowercase hex characters. Only the SHA-256 verifier of those ASCII characters (without a newline) belongs in `ADMIN_KEY_SHA256`. Never use a human password. Keep the original outside the checkout in a private password manager. The verifier is public. Rotate by replacing it and deploying; this invalidates cookies from the previous key. To disable access, remove the verifier. Do not restore an old verifier when rolling back.
- Sessions use an opaque Secure, HttpOnly, SameSite=Strict host-only cookie with an eight-hour absolute limit. Logout revokes the hashed token in the existing Durable Object. Login throttling is best effort per Worker isolate. Admin endpoints require same-origin POST for writes and prohibit caching.
- `src/site/traffic.js` sends fixed event codes only. Browser views count visible page loads, not unique people. External referrers are grouped in the browser and can be absent. Anonymous events can be repeated or blocked. No form fields, visitor IDs or raw referring URLs go into the aggregate tables. Never treat a click as a signed order. The storefront metric counts outbound clicks, not successful arrivals.
- `worker/metrics.js` reads the existing `daily_clicks` rows alongside new `site_counts`, grouped by Jakarta calendar day. The controls cover today, 7, 28 or 90 days. Aggregate data is retained until removed by the operator. SEO and AI samples are site-wide. AI observations are administrator-entered outcomes for fixed prompts, one per day, engine and question. They are separate from actual web referrals. No AI service or paid model is called.
- Optional Google integration: enable the Search Console API and give a dedicated service account restricted read access to the verified site. Set its JSON as the Cloudflare Worker **secret** `GSC_SERVICE_ACCOUNT`, never in Git or a frontend variable. Default property is `sc-domain:escool.id`. For a URL-prefix property set `GSC_PROPERTY` to its exact verified URL. The Google tab queries web totals and the top 50 queries for a Pacific-time window ending three days ago. No credentials means an explicit unconnected state. The weekly review stores only flagged page/query pairs and their two click-through rates in private Worker storage until the next review.
- Local checks: run `npm run check`, then `npx wrangler dev --local` with a loopback `ADMIN_ORIGIN` and a disposable test verifier in ignored `.dev.vars`. Never use the production key locally. Verify a signed-out stats request returns 401, both origins and credentials are checked, filters and CSV match test counts, and logout invalidates the previous session. Test events only on local data.

## Buyer tools and editorial checks

- `/solutions/#selector` and `/solutions/#cost` share the product catalogue. `src/site/tools/rules.js` handles demand, size, constraints and simple cash flow. Shopping and operating-cost inputs stay in page memory. The quote form only forwards the visitor-confirmed draft. `?model=es48b#cost` accepts a catalogue ID, never cost values.
- `/resources/#knowledge` offers 30 three-language answers in six groups. The source is `src/site/knowledge/topics.js`. Keep anchors stable and update the groups and their regression checks when adding entries. Linked model specifications and drink calculations refresh at build time. Keep numerical examples separate from measured output.
- The Worker runs at 01:15 and 06:15 WIB. `worker/updates.js` checks price sources and refreshes a private report every seven days. The first admin view can preview current coverage before the first run. The two adjacent 28-day periods omit the current day. The minimum history gate uses the first Indonesian page view. Inspect outages or campaigns before acting. For each comparable product with at least 100 views per period and five earlier sales clicks, a 30% relative drop in clicks per view prompts a catalogue-based Indonesian draft. Drafts appear under the admin content tab. Review and edit the corresponding topic in Git in all three languages, run checks, then publish via master. No automatic edits to reviewed copy and no model tokens.
- With Search Console enabled, the weekly task separately compares the top 500 Indonesian-market page/query rows in each Pacific-time window ending three days before the run. It flags up to ten matching non-brand rows with at least 100 impressions per period, five earlier clicks, position within two ranks and a relative CTR decline above 30%. Missing data stays unknown.
- To disable collection, remove the applicable Worker secrets. A static-only deployment provides manual calculations and quotes.

## Optional reference-price sources

Configure Worker secrets `SHOPEE_PRICE_SOURCE` and `TIKTOK_PRICE_SOURCE` only after verifying store ownership and exact standard single-unit SKU mapping. Each is JSON with `url` (HTTPS), `shop` (expected shop identifier) and `token` (read-only bearer token). These are contracts for two authorised, normalised store exports. Raw store pages and seller API credentials cannot be used directly. The adapters supplying those exports must exclude personal discounts, shipping, accessories, crossed-out and ranged prices.

The response MIME type is application/json. It must contain `platform` (shopee or tiktok), `shop`, the current Jakarta `date` in YYYY-MM-DD format and `items`. Each item needs exact catalogue `model`, a nonempty `sku`, `variant` equal to standard, `quantity` 1, `currency` IDR, `priceType` public-current, `available` true, and a positive integer `amount`. Ambiguous, missing or stale data leaves the quote path available. Only the rounded average and date are exposed at `/api/prices`. Neither shop listing is edited. The unit reference excludes any commitment about tax, installation, freight and custom orders. See `tests/selection.test.mjs` for isolated feed and failure examples.

## Purchasing WhatsApp clicks

Originally only ES-48A and ES-48B tracked purchasing WhatsApp clicks. The Worker now counts final purchasing links across all pages. The model field identifies the source model or page. Opening the quote form, emailing, and after-sales links do not count. The source page and language identify the click. No message, contact details, visitor identifier or cookie is stored with it. A click does not confirm that a message was sent.

In the production Cloudflare account, open **Durable Objects → PurchaseClickCounter → Data Studio**, and enter the object name `purchasing`. The private `daily_clicks` table stores daily counters in Jakarta time. For the most recent 28 calendar days:

```sql
SELECT day, model, locale, clicks
FROM daily_clicks
WHERE day >= date('now', '+7 hours', '-27 days')
ORDER BY day DESC, model, locale;
```

In the Docker deployment, only successful legacy ES-48 counter requests emit a `purchase_whatsapp_click` JSON line to NGINX stdout, available to the deployment's log collector.

## Rollback

Baseline before the approved redesign: `b15052c` on master. Restore the previous deployment using Cloudflare's deployment rollback control, then revert the redesign Git commit if required. Do not force-push shared history. Keep the previous deployment until the new website passes live checks.
