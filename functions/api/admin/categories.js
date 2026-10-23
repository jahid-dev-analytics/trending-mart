// POST /api/admin/categories { name } → new shop section, e.g. "গ্যাজেট"
import { json } from "../../../lib/catalog.js";

export async function onRequestPost({ request, env }) {
  const body = await request.json().catch(() => ({}));
  const name = String(body.name ?? "").replace(/\s+/g, " ").trim().slice(0, 40);
  if (name.length < 2) return json({ error: "ক্যাটাগরির নাম লিখুন" }, 422);

  const dup = await env.DB.prepare("SELECT slug FROM categories WHERE name = ?").bind(name).first();
  if (dup) return json({ ok: true, slug: dup.slug, name });

  // Bangla names cannot become a URL-safe id, so the id is generated.
  const slug = "c-" + crypto.randomUUID().slice(0, 8);
  const { n } = await env.DB.prepare("SELECT COALESCE(MAX(sort), 0) + 1 AS n FROM categories").first();
  await env.DB.prepare("INSERT INTO categories (slug, name, sort) VALUES (?, ?, ?)").bind(slug, name, n).run();
  return json({ ok: true, slug, name }, 201);
}
