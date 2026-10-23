// Validation for products saved from the admin editor. Everything a customer
// sees is checked here, so a typo in the panel can never break the shop.

export const ICONS = ["hand", "orbit", "light", "battery", "shield", "gift", "truck", "cash", "check", "phone", "box"];
export const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{0,58}[a-z0-9])?$/;
const IMAGE_RE = /^\/img\/[A-Za-z0-9/_.-]+$/;

const str = (v, max) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);
// Multi-line text (descriptions, answers): keep line breaks, trim each line.
const text = (v, max) => String(v ?? "").replace(/\r/g, "").split("\n").map((l) => l.trim()).join("\n").trim().slice(0, max);
const isInt = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;

function list(v, max, map) {
  return (Array.isArray(v) ? v : []).slice(0, max).map(map).filter(Boolean);
}

// YouTube page links become embeddable links; mp4 and embed links pass through.
export function normalizeVideo(url) {
  const u = str(url, 300);
  if (!u) return "";
  const yt = u.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
  return /^https:\/\//.test(u) || u.startsWith("/") ? u : null;
}

/** Returns { product } or { error } (error text is shown to the shop owner). */
export function validateProduct(b, { categories }) {
  const name = str(b.name, 120);
  if (name.length < 2) return { error: "প্রোডাক্টের নাম লিখুন" };

  const slug = str(b.slug, 60).toLowerCase();
  if (!SLUG_RE.test(slug)) return { error: "লিংক শুধু ইংরেজি ছোট হাতের অক্ষর, সংখ্যা আর - দিয়ে লিখুন (যেমন: flying-orb)" };

  if (!categories.some((c) => c.slug === b.category)) return { error: "ক্যাটাগরি বেছে নিন" };

  if (!isInt(b.price, 1, 1000000)) return { error: "বিক্রয় মূল্য সঠিক নয়" };
  if (!isInt(b.compare_at, 0, 1000000)) return { error: "আগের দাম সঠিক নয়" };
  if (b.compare_at && b.compare_at <= b.price) {
    return { error: "আগের দাম বিক্রয় মূল্যের চেয়ে বেশি হতে হবে। ছাড় দেখাতে না চাইলে ০ দিন।" };
  }

  const images = list(b.images, 12, (u) => (IMAGE_RE.test(String(u)) ? String(u) : null));
  if (!images.length) return { error: "অন্তত একটা ছবি দিন" };

  const video = normalizeVideo(b.video);
  if (video === null) return { error: "ভিডিও লিংকটা ঠিক নয় (YouTube লিংক বা https দিয়ে শুরু হওয়া লিংক দিন)" };

  const product = {
    slug,
    name,
    name_en: str(b.name_en, 120),
    category: b.category,
    sku: str(b.sku, 40) || "TM-" + slug.toUpperCase(),
    short: text(b.short, 500),
    price: b.price,
    compare_at: b.compare_at,
    in_stock: !!b.in_stock,
    active: !!b.active,
    images,
    // Optional separate share picture; empty means the first photo is used.
    og_image: IMAGE_RE.test(String(b.og_image || "")) ? String(b.og_image) : "",
    video,
    features: list(b.features, 12, (f) => {
      const title = str(f?.title, 80);
      return title ? { icon: ICONS.includes(f.icon) ? f.icon : "box", title, text: text(f.text, 300) } : null;
    }),
    steps: list(b.steps, 10, (s) => {
      const title = str(s?.title, 80);
      return title ? { title, text: text(s.text, 300) } : null;
    }),
    specs: list(b.specs, 20, (s) => {
      const k = str(Array.isArray(s) ? s[0] : "", 60);
      const v = str(Array.isArray(s) ? s[1] : "", 120);
      return k && v ? [k, v] : null;
    }),
    in_box: list(b.in_box, 15, (x) => str(x, 100) || null),
    faq: list(b.faq, 15, (f) => {
      const q = str(f?.q, 150);
      const a = text(f?.a, 600);
      return q && a ? { q, a } : null;
    }),
    reviews: list(b.reviews, 20, (r) => {
      const t = text(r?.text, 500);
      const n = str(r?.name, 60);
      return t && n ? { name: n, city: str(r.city, 40), stars: isInt(r.stars, 1, 5) ? r.stars : 5, text: t } : null;
    }),
  };
  return { product };
}

export function productParams(p) {
  return [
    p.category, p.sku, p.name, p.name_en, p.short, p.price, p.compare_at, p.in_stock ? 1 : 0, p.active ? 1 : 0,
    JSON.stringify(p.images), p.og_image, p.video,
    JSON.stringify(p.features), JSON.stringify(p.steps), JSON.stringify(p.specs),
    JSON.stringify(p.in_box), JSON.stringify(p.faq), JSON.stringify(p.reviews),
  ];
}

// Column order matches productParams().
export const PRODUCT_COLS = [
  "category", "sku", "name", "name_en", "short", "price", "compare_at", "in_stock", "active",
  "images", "og_image", "video", "features", "steps", "specs", "in_box", "faq", "reviews",
];
export const PRODUCT_SET =
  PRODUCT_COLS.map((c) => `${c} = ?`).join(", ") + ", updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now')";

// Uploaded photos that no product uses any more (and are over a day old, so
// a half-finished edit does not lose its fresh uploads) are deleted.
export async function cleanupImages(env) {
  const { results } = await env.DB.prepare("SELECT images, og_image FROM products").all();
  const used = new Set();
  for (const r of results) {
    for (const u of JSON.parse(r.images || "[]")) used.add(u);
    if (r.og_image) used.add(r.og_image);
  }
  const { results: old } = await env.DB.prepare(
    "SELECT id, mime FROM images WHERE created_at < strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-1 day')"
  ).all();
  const stale = old.filter((i) => !used.has(imageUrl(i.id, i.mime))).map((i) => i.id);
  if (stale.length) {
    await env.DB.batch(stale.map((id) => env.DB.prepare("DELETE FROM images WHERE id = ?").bind(id)));
  }
}

export const imageUrl = (id, mime) => `/img/u/${id}.${mime === "image/webp" ? "webp" : mime === "image/png" ? "png" : "jpg"}`;
