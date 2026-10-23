// Products and shop settings. data/*.json holds the defaults; prices, stock
// and delivery charges edited in /admin/products are stored in the D1
// `overrides` table and laid on top at request time. The browser never
// decides a price: the order API recalculates everything from loadCatalog().
import baseSettings from "../data/settings.json";
import catalog from "../data/products.json";

export { baseSettings };
export const categories = catalog.categories;
export const baseProducts = catalog.products;

// The only product fields the admin panel may change.
export const EDITABLE = ["price", "compare_at", "in_stock"];

export async function loadCatalog(env) {
  let o = {};
  try {
    const { results } = await env.DB.prepare("SELECT key, value FROM overrides").all();
    o = Object.fromEntries(results.map((r) => [r.key, JSON.parse(r.value)]));
  } catch {
    // Table missing (migration not applied yet): fall back to data/*.json.
  }

  const settings = structuredClone(baseSettings);
  for (const [area, fee] of Object.entries(o.shipping || {})) {
    if (settings.shipping[area]) settings.shipping[area].fee = fee;
  }

  const products = baseProducts.map((p) => {
    const edit = o["product:" + p.slug] || {};
    const picked = Object.fromEntries(EDITABLE.filter((k) => k in edit).map((k) => [k, edit[k]]));
    return { ...p, ...picked };
  });

  return { settings, categories, products, findProduct: (slug) => products.find((p) => p.slug === slug) };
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
