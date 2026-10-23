// Products, categories and delivery charges. Products and categories live in
// D1 and are managed from /admin/products; data/settings.json holds the shop
// details, and delivery-charge edits are stored in the `overrides` table.
// The browser never decides a price: the order API recalculates everything
// from loadCatalog().
import baseSettings from "../data/settings.json";

export { baseSettings };

const JSON_COLS = ["images", "features", "steps", "specs", "in_box", "faq", "reviews"];

export function rowToProduct(r) {
  const p = { ...r, in_stock: !!r.in_stock, active: !!r.active };
  for (const c of JSON_COLS) p[c] = JSON.parse(r[c] || "[]");
  return p;
}

export async function loadCatalog(env, { includeHidden = false } = {}) {
  const [prods, cats, ov] = await env.DB.batch([
    env.DB.prepare(`SELECT * FROM products ${includeHidden ? "" : "WHERE active = 1"} ORDER BY sort, created_at`),
    env.DB.prepare("SELECT slug, name FROM categories ORDER BY sort, name"),
    env.DB.prepare("SELECT value FROM overrides WHERE key = 'shipping'"),
  ]);

  const settings = structuredClone(baseSettings);
  const fees = ov.results[0] ? JSON.parse(ov.results[0].value) : {};
  for (const [area, fee] of Object.entries(fees)) {
    if (settings.shipping[area]) settings.shipping[area].fee = fee;
  }

  const products = prods.results.map(rowToProduct);
  return {
    settings,
    categories: cats.results,
    products,
    findProduct: (slug) => products.find((p) => p.slug === slug),
  };
}

export async function saveOverride(env, key, value) {
  await env.DB.prepare(
    `INSERT INTO overrides (key, value, updated_at) VALUES (?, ?, strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
  ).bind(key, JSON.stringify(value)).run();
}

export const json = (body, status = 200, headers = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", ...headers },
  });

export const STATUSES = ["new", "confirmed", "shipped", "delivered", "cancelled", "returned"];
