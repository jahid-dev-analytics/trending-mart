// GET    /api/admin/products/:slug  → full product for the editor
// PUT    /api/admin/products/:slug  → save the editor form (the link/slug never changes)
// PATCH  /api/admin/products/:slug  { in_stock?, active? } → quick toggles from the list
// DELETE /api/admin/products/:slug  → remove (past orders keep their own copy)
import { loadCatalog, rowToProduct, json } from "../../../../lib/catalog.js";
import { validateProduct, productParams, PRODUCT_SET, cleanupImages } from "../../../../lib/products.js";

const find = (env, slug) => env.DB.prepare("SELECT * FROM products WHERE slug = ?").bind(slug).first();

export async function onRequestGet({ params, env }) {
  const row = await find(env, params.slug);
  return row ? json({ product: rowToProduct(row) }, 200, { "cache-control": "no-store" }) : json({ error: "পাওয়া যায়নি" }, 404);
}

export async function onRequestPut({ params, request, env, waitUntil }) {
  if (!(await find(env, params.slug))) return json({ error: "পাওয়া যায়নি" }, 404);
  const body = await request.json().catch(() => ({}));
  const { categories } = await loadCatalog(env, { includeHidden: true });
  const { product: p, error } = validateProduct({ ...body, slug: params.slug }, { categories });
  if (error) return json({ error }, 422);

  await env.DB.prepare(`UPDATE products SET ${PRODUCT_SET} WHERE slug = ?`).bind(...productParams(p), p.slug).run();
  waitUntil(cleanupImages(env));
  return json({ ok: true, slug: p.slug });
}

export async function onRequestPatch({ params, request, env }) {
  const body = await request.json().catch(() => ({}));
  const sets = [];
  const args = [];
  for (const k of ["in_stock", "active"]) {
    if (typeof body[k] === "boolean") { sets.push(`${k} = ?`); args.push(body[k] ? 1 : 0); }
  }
  if (!sets.length) return json({ error: "কিছু পাঠানো হয়নি" }, 400);
  const row = await env.DB.prepare(
    `UPDATE products SET ${sets.join(", ")}, updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE slug = ? RETURNING slug`
  ).bind(...args, params.slug).first();
  return row ? json({ ok: true }) : json({ error: "পাওয়া যায়নি" }, 404);
}

export async function onRequestDelete({ params, env, waitUntil }) {
  const row = await env.DB.prepare("DELETE FROM products WHERE slug = ? RETURNING slug").bind(params.slug).first();
  if (!row) return json({ error: "পাওয়া যায়নি" }, 404);
  waitUntil(cleanupImages(env));
  return json({ ok: true });
}
