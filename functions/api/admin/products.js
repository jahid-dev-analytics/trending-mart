// GET /api/admin/products  → current price / stock per product + delivery charges
// PUT /api/admin/products  { product: { slug, price, compare_at, in_stock } }
//                          { shipping: { inside_dhaka: 70, outside_dhaka: 130 } }
import { loadCatalog, saveOverride, baseProducts, baseSettings, json } from "../../../lib/catalog.js";

const isInt = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;

export async function onRequestGet({ env }) {
  const { settings, products } = await loadCatalog(env);
  return json({
    products: products.map((p) => ({
      slug: p.slug,
      name: p.name,
      image: p.images[0],
      price: p.price,
      compare_at: p.compare_at || 0,
      in_stock: p.in_stock,
    })),
    shipping: settings.shipping,
  });
}

export async function onRequestPut({ request, env }) {
  const body = await request.json().catch(() => ({}));

  if (body.product) {
    const { slug, price, compare_at, in_stock } = body.product;
    if (!baseProducts.some((p) => p.slug === slug)) return json({ error: "প্রোডাক্ট পাওয়া যায়নি" }, 404);
    if (!isInt(price, 1, 1000000)) return json({ error: "বিক্রয় মূল্য সঠিক নয়" }, 422);
    if (!isInt(compare_at, 0, 1000000)) return json({ error: "আগের দাম সঠিক নয়" }, 422);
    if (compare_at && compare_at <= price) {
      return json({ error: "আগের দাম বিক্রয় মূল্যের চেয়ে বেশি হতে হবে। ছাড় দেখাতে না চাইলে ০ দিন।" }, 422);
    }
    if (typeof in_stock !== "boolean") return json({ error: "স্টক ঠিক নয়" }, 422);
    await saveOverride(env, "product:" + slug, { price, compare_at, in_stock });
    return json({ ok: true });
  }

  if (body.shipping) {
    const fees = {};
    for (const area of Object.keys(baseSettings.shipping)) {
      const fee = body.shipping[area];
      if (!isInt(fee, 0, 5000)) return json({ error: "ডেলিভারি চার্জ সঠিক নয়" }, 422);
      fees[area] = fee;
    }
    await saveOverride(env, "shipping", fees);
    return json({ ok: true });
  }

  return json({ error: "কিছু পাঠানো হয়নি" }, 400);
}
