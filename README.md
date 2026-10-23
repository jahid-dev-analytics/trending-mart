# Trending Mart

Bangla, mobile-first order site for social-commerce selling in Bangladesh.
Customers tap "Order now" on a Facebook / Instagram / TikTok post or ad, land
on a product page, fill a 4-field cash-on-delivery form, and the order lands in
a password-protected admin panel. No Messenger back-and-forth.

**Stack:** Cloudflare Pages (static site) + Pages Functions (API) + D1 (SQLite
orders database). Free tier, no server to maintain.

Business steps (accounts, deploy, tracking, ads) are in [ROADMAP.md](ROADMAP.md), written in Bangla.

## Layout

```
data/settings.json     brand, phone, delivery charges, GTM id
data/products.json     categories + products (single source of truth for prices)
public/                everything served to visitors
  product.html         template for /p/<slug>
  admin/               order panel + price/stock/delivery editor (behind Basic auth)
functions/
  p/[slug].js          fills product.html + OG tags server-side (link previews)
  api/catalog.js       GET settings + products
  api/orders.js        POST new order (re-prices everything server-side)
  api/admin/...        orders list / update / CSV, products price editor
  admin/_middleware.js, api/admin/_middleware.js → lib/auth.js
lib/                   shared code (catalog, auth)
migrations/            D1 schema
```

## Run locally

```bash
npm install
cp .dev.vars.example .dev.vars   # then set ADMIN_PASSWORD
npm run db:local
npm run dev                      # http://localhost:4193
```

Product page: `/p/flying-orb` · Admin: `/admin/` (user `admin`).

## Add a product

Copy a block in `data/products.json`, change `slug`, `sku`, names, price,
images (put files in `public/img/<slug>/`). It appears on the home page and at
`/p/<slug>` automatically. The order API refuses products with
`"in_stock": false`.

## Optional secrets

| Name | Purpose |
|---|---|
| `ADMIN_PASSWORD` | required, admin panel password |
| `ADMIN_USER` | defaults to `admin` |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | instant Telegram message per new order |

## Analytics

`public/js/site.js` pushes GA4-shaped `view_item`, `begin_checkout` and
`purchase` events to `dataLayer`. Set `gtm_id` in `data/settings.json` and
configure GA4 / Meta Pixel / TikTok Pixel inside the GTM container.

## Editing prices without a deploy

`/admin/products` saves price, compare-at price, stock and delivery fees to
the D1 `overrides` table (migration `0002`). `lib/catalog.js → loadCatalog()`
lays those on top of `data/*.json` for every request, so the product page,
catalog API and order API all use the edited values. Names, images and copy
still come from `data/products.json` and need a deploy.
