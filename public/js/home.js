import { bn, taka, esc, renderChrome } from "./site.js";

const res = await fetch("/api/catalog");
const { settings, categories, products } = await res.json();
renderChrome(settings);
document.getElementById("tagline").textContent = settings.tagline;

// One block per category that has products; new categories appear on their own.
document.getElementById("catalog").innerHTML = categories
  .map((c) => {
    const items = products.filter((p) => p.category === c.slug);
    if (!items.length) return "";
    return `
      <h2 class="cat-title">${esc(c.name)}</h2>
      <div class="grid">${items.map(card).join("")}</div>`;
  })
  .join("");

function card(p) {
  const off = p.compare_at > p.price ? Math.round((1 - p.price / p.compare_at) * 100) : 0;
  return `
    <a class="card" href="/p/${esc(p.slug)}">
      <div class="img">
        <img src="${esc(p.images[0])}" alt="${esc(p.name)}" loading="lazy" width="400" height="400">
        ${off ? `<span class="badge-off" style="position:absolute;top:10px;left:10px;background:var(--danger);padding:4px 10px;border-radius:999px;font-weight:700;font-size:.85rem">${bn(off)}% ছাড়</span>` : ""}
      </div>
      <div class="body">
        <h3>${esc(p.name)}</h3>
        <div class="pr"><b>${taka(p.price)}</b>${p.compare_at > p.price ? `<s>${taka(p.compare_at)}</s>` : ""}</div>
        <span class="go">${p.in_stock ? "অর্ডার করুন" : "স্টক শেষ"}</span>
      </div>
    </a>`;
}
