import { loadCatalog, json } from "../../lib/catalog.js";

// no-cache: a price changed in the admin panel must show on the next visit.
export async function onRequestGet({ env }) {
  const { settings, categories, products } = await loadCatalog(env);
  return json({ settings, categories, products }, 200, { "cache-control": "no-cache" });
}
