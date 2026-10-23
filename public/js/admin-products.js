import { taka, esc } from "./site.js";
import { toast, readTaka, send } from "./admin-common.js";

const $ = (id) => document.getElementById(id);

function productItem(p, cats) {
  const cat = cats.find((c) => c.slug === p.category);
  return `
    <article class="pitem" data-slug="${esc(p.slug)}">
      <img src="${esc(p.image)}" alt="" loading="lazy">
      <div>
        <b>${esc(p.name)}</b>
        <div class="pr">${taka(p.price)}${p.compare_at > p.price ? `<s>${taka(p.compare_at)}</s>` : ""}</div>
        <div class="badges">
          ${cat ? `<span class="badge">${esc(cat.name)}</span>` : ""}
          ${p.in_stock ? "" : '<span class="badge bad">স্টক শেষ</span>'}
          ${p.active ? "" : '<span class="badge bad">লুকানো</span>'}
        </div>
      </div>
      <div class="toggles">
        <label class="switch"><input type="checkbox" data-t="in_stock" ${p.in_stock ? "checked" : ""}> স্টকে আছে</label>
        <label class="switch"><input type="checkbox" data-t="active" ${p.active ? "checked" : ""}> ওয়েবসাইটে দেখাবে</label>
      </div>
      <div class="acts">
        <a class="primary" href="/admin/edit?slug=${encodeURIComponent(p.slug)}">এডিট</a>
        <a href="/p/${esc(p.slug)}" target="_blank" rel="noopener">দেখুন ↗</a>
      </div>
    </article>`;
}

function shippingForm(shipping) {
  const form = $("shipping");
  form.innerHTML = Object.entries(shipping).map(([key, a]) => `
      <label class="pfield">${esc(a.label)} (টাকা)
        <input name="${esc(key)}" inputmode="numeric" autocomplete="off" value="${a.fee}">
      </label>`).join("") +
    `<p class="perr" role="alert"></p><button class="btn btn-block" type="submit">সেভ করুন</button>`;

  form.onsubmit = async (e) => {
    e.preventDefault();
    const err = form.querySelector(".perr");
    err.classList.remove("show");
    const fees = {};
    for (const key of Object.keys(shipping)) fees[key] = readTaka(form.elements[key]);
    try {
      if (Object.values(fees).some((f) => !Number.isInteger(f))) throw new Error("শুধু সংখ্যা লিখুন");
      await send("/api/admin/products", "PUT", { shipping: fees });
      toast("ডেলিভারি চার্জ সেভ হয়েছে");
    } catch (ex) {
      err.textContent = ex.message;
      err.classList.add("show");
    }
  };
}

async function load() {
  const res = await fetch("/api/admin/products");
  if (!res.ok) { $("products").innerHTML = `<p class="muted">লোড হয়নি (${res.status})</p>`; return; }
  const { products, categories, shipping } = await res.json();

  $("products").innerHTML = products.length
    ? products.map((p) => productItem(p, categories)).join("")
    : '<p class="muted">এখনো কোনো প্রোডাক্ট নেই। "+ নতুন প্রোডাক্ট" চাপুন।</p>';
  $("cats").innerHTML = categories.map((c) => `<span class="badge">${esc(c.name)}</span>`).join("");
  shippingForm(shipping);
}

// Quick on/off switches on each card.
$("products").addEventListener("change", async (e) => {
  const key = e.target.dataset.t;
  if (!key) return;
  const slug = e.target.closest(".pitem").dataset.slug;
  try {
    await send("/api/admin/products/" + encodeURIComponent(slug), "PATCH", { [key]: e.target.checked });
    toast("সেভ হয়েছে");
    load();
  } catch (ex) {
    e.target.checked = !e.target.checked;
    toast(ex.message);
  }
});

$("cat-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const err = $("cat-err");
  err.classList.remove("show");
  try {
    await send("/api/admin/categories", "POST", { name: e.target.name.value });
    e.target.reset();
    toast("ক্যাটাগরি যোগ হয়েছে");
    load();
  } catch (ex) {
    err.textContent = ex.message;
    err.classList.add("show");
  }
});

load();
