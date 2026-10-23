// GET  /api/admin/products  → every product (hidden ones too), categories, delivery charges
// POST /api/admin/products  → create a product (full editor form)
// PUT  /api/admin/products  { shipping: { inside_dhaka, outside_dhaka } }
import { loadCatalog, saveOverride, baseSettings, json } from "../../../lib/catalog.js";
import { validateProduct, productParams, PRODUCT_COLS, cleanupImages } from "../../../lib/products.js";

const isInt = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;

export async function onRequestGet({ env }) {
  const { settings, categories, products } = await loadCatalog(env, { includeHidden: true });
  return json(
    {
      products: products.map((p) => ({
        slug: p.slug, name: p.name, category: p.category, image: p.images[0] || "",
        price: p.price, compare_at: p.compare_at, in_stock: p.in_stock, active: p.active,
      })),
      categories,
      shipping: settings.shipping,
    },
    200,
    { "cache-control": "no-store" }
  );
}

export async function onRequestPost({ request, env, waitUntil }) {
  const body = await request.json().catch(() => ({}));
  const { categories } = await loadCatalog(env, { includeHidden: true });
  const { product: p, error } = validateProduct(body, { categories });
  if (error) return json({ error }, 422);

  const exists = await env.DB.prepare("SELECT 1 FROM products WHERE slug = ?").bind(p.slug).first();
  if (exists) return json({ error: "এই লিংকে আগে থেকেই একটা প্রোডাক্ট আছে। অন্য লিংক দিন।" }, 409);

  const { n } = await env.DB.prepare("SELECT COALESCE(MAX(sort), 0) + 1 AS n FROM products").first();
  await env.DB.prepare(
    `INSERT INTO products (${PRODUCT_COLS.join(", ")}, slug, sort) VALUES (${PRODUCT_COLS.map(() => "?").join(", ")}, ?, ?)`
  ).bind(...productParams(p), p.slug, n).run();

  waitUntil(cleanupImages(env));
  return json({ ok: true, slug: p.slug }, 201);
}

export async function onRequestPut({ request, env }) {
  const body = await request.json().catch(() => ({}));
  if (!body.shipping) return json({ error: "কিছু পাঠানো হয়নি" }, 400);

  const fees = {};
  for (const area of Object.keys(baseSettings.shipping)) {
    const fee = body.shipping[area];
    if (!isInt(fee, 0, 5000)) return json({ error: "ডেলিভারি চার্জ সঠিক নয়" }, 422);
    fees[area] = fee;
  }
  await saveOverride(env, "shipping", fees);
  return json({ ok: true });
}
