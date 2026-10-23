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
data/settings.json     brand, phone, default delivery charges, GTM id
public/                everything served to visitors
  product.html         template for /p/<slug>
  admin/               orders, product list, product editor (behind Basic auth)
functions/
  p/[slug].js          fills product.html + OG tags server-side (link previews)
  api/catalog.js       GET settings + products
  api/orders.js        POST new order (re-prices everything server-side)
  api/admin/...        orders, products CRUD, image upload, categories
  img/u/[file].js      serves photos uploaded from the admin (edge-cached)
  admin/_middleware.js, api/admin/_middleware.js → lib/auth.js
lib/                   shared code (catalog, product validation, auth)
migrations/            D1 schema; 0003 holds the original product seed
```

## Run locally

```bash
npm install
cp .dev.vars.example .dev.vars   # then set ADMIN_PASSWORD
npm run db:local
npm run dev                      # http://localhost:4193
```

Product page: `/p/flying-orb` · Admin: `/admin/` (user `admin`).

## Products

Products and categories live in D1 (`products`, `categories`) and are managed
at `/admin/products` → `/admin/edit?slug=…`. `lib/products.js` validates every
field server-side. Photos are shrunk in the browser to ≤1200px JPEG and stored
base64 in the D1 `images` table (≤1.4 MB each, served at `/img/u/<id>.jpg` and
cached at the edge for a year), so no R2 bucket or card on file is needed.
Unused uploads older than a day are removed on the next product save.
Hidden (`active = 0`) or out-of-stock products cannot be ordered.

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
