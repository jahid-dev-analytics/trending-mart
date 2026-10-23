// Single source of truth for products and shop settings. The browser never
// decides a price: the order API recalculates everything from these files.
import settings from "../data/settings.json";
import catalog from "../data/products.json";

export { settings };
export const categories = catalog.categories;
export const products = catalog.products;
export const findProduct = (slug) => products.find((p) => p.slug === slug);

export const json = (body, status = 200, headers = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", ...headers },
  });

export const STATUSES = ["new", "confirmed", "shipped", "delivered", "cancelled", "returned"];
