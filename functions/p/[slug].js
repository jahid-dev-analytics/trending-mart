// /p/<slug> — renders product.html with the product's data and share tags
// filled in on the server, so Facebook/Instagram/TikTok link previews show the
// right title, price and photo.
import { loadCatalog } from "../../lib/catalog.js";

export async function onRequestGet({ params, request, env }) {
  const { settings, categories, findProduct } = await loadCatalog(env);
  const product = findProduct(params.slug);
  const url = new URL(request.url);
  const tpl = await env.ASSETS.fetch(new URL("/product", url));

  const pageData = JSON.stringify({ settings, categories, product: product || null }).replace(/</g, "\\u003c");

  if (!product) {
    return new HTMLRewriter()
      .on("script#page-data", { element: (el) => el.setInnerContent(pageData) })
      .transform(new Response(tpl.body, { status: 404, headers: tpl.headers }));
  }

  const canonical = `${url.origin}/p/${product.slug}`;
  const title = `${product.name} | ${settings.brand}`;
  const desc = `${product.short} মূল্য ৳${product.price}, ক্যাশ অন ডেলিভারি।`;
  const image = new URL(product.og_image || product.images[0], url.origin).href;

  const set = (attr, value) => ({ element: (el) => el.setAttribute(attr, value) });

  return new HTMLRewriter()
    .on("title", { element: (el) => el.setInnerContent(title) })
    .on('meta[name="description"]', set("content", desc))
    .on('meta[property="og:title"]', set("content", title))
    .on('meta[property="og:description"]', set("content", desc))
    .on('meta[property="og:image"]', set("content", image))
    .on('meta[property="og:url"]', set("content", canonical))
    .on('link[rel="canonical"]', set("href", canonical))
    .on("script#page-data", { element: (el) => el.setInnerContent(pageData) })
    .transform(new Response(tpl.body, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-cache" } }));
}
