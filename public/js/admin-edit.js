import { bn, taka, esc, icon } from "./site.js";
import { toast, readTaka, send } from "./admin-common.js";

const $ = (id) => document.getElementById(id);
const form = $("ed");
const slugParam = new URLSearchParams(location.search).get("slug");
const isNew = !slugParam;

const ICON_NAMES = {
  hand: "হাত", orbit: "ঘূর্ণন", light: "আলো", battery: "ব্যাটারি", shield: "সুরক্ষা", gift: "উপহার",
  truck: "ডেলিভারি", cash: "টাকা", check: "টিক", phone: "ফোন", box: "বক্স",
};

// Repeatable sections. `to`/`from` convert between the stored shape and rows.
const LISTS = [
  {
    key: "features", title: "বৈশিষ্ট্য", hint: "কেন কিনবে? ৩–৬টা পয়েন্ট দিন।", add: "+ বৈশিষ্ট্য যোগ করুন", max: 12,
    fields: [{ k: "icon", type: "icon" }, { k: "title", label: "শিরোনাম", ph: "যেমন: USB রিচার্জেবল" }, { k: "text", label: "বিস্তারিত", type: "textarea" }],
  },
  {
    key: "steps", title: "কিভাবে ব্যবহার করবেন", hint: "ধাপগুলো ক্রমানুসারে লিখুন।", add: "+ ধাপ যোগ করুন", max: 10,
    fields: [{ k: "title", label: "ধাপ", ph: "যেমন: চার্জ দিন" }, { k: "text", label: "বিস্তারিত", type: "textarea" }],
  },
  {
    key: "specs", title: "স্পেসিফিকেশন", hint: "যেমন: ওজন, আকার, ব্যাটারি।", add: "+ স্পেসিফিকেশন যোগ করুন", max: 20,
    fields: [{ k: "a", label: "বিষয়", ph: "যেমন: ওজন" }, { k: "b", label: "মান", ph: "যেমন: ১২০ গ্রাম" }],
    to: (rows) => rows.map((r) => [r.a, r.b]), from: (v) => v.map(([a, b]) => ({ a, b })),
  },
  {
    key: "in_box", title: "বক্সে যা পাবেন", hint: "", add: "+ জিনিস যোগ করুন", max: 15,
    fields: [{ k: "v", label: "জিনিস", ph: "যেমন: ১টি USB কেবল" }],
    to: (rows) => rows.map((r) => r.v), from: (v) => v.map((x) => ({ v: x })),
  },
  {
    key: "faq", title: "প্রশ্নোত্তর", hint: "কাস্টমাররা যা বারবার জিজ্ঞেস করে।", add: "+ প্রশ্ন যোগ করুন", max: 15,
    fields: [{ k: "q", label: "প্রশ্ন" }, { k: "a", label: "উত্তর", type: "textarea" }],
  },
  {
    key: "reviews", title: "কাস্টমার রিভিউ", hint: "⚠️ শুধু আসল কাস্টমারের রিভিউ দিন। বানানো রিভিউ দিলে Facebook অ্যাড বন্ধ হতে পারে।", add: "+ রিভিউ যোগ করুন", max: 20,
    fields: [{ k: "name", label: "কাস্টমারের নাম" }, { k: "city", label: "শহর" }, { k: "stars", type: "stars", label: "রেটিং" }, { k: "text", label: "রিভিউ", type: "textarea" }],
  },
];

const state = {
  images: [], og_image: "", sku: "",
  ...Object.fromEntries(LISTS.map((l) => [l.key, []])),
};
let dirty = false;
let slugTouched = false;

// ---------- Repeatable lists ----------
function fieldHtml(list, f, row, i) {
  const name = `data-l="${list.key}" data-i="${i}" data-k="${f.k}"`;
  const v = row[f.k] ?? "";
  if (f.type === "icon") {
    return `<div class="icon-pick"><span>${icon(v || "box")}</span>
      <label>আইকন<select ${name}>${Object.entries(ICON_NAMES).map(([k, n]) => `<option value="${k}" ${k === (v || "box") ? "selected" : ""}>${n}</option>`).join("")}</select></label></div>`;
  }
  if (f.type === "stars") {
    return `<label>${f.label}<select ${name}>${[5, 4, 3, 2, 1].map((s) => `<option value="${s}" ${s === (v || 5) ? "selected" : ""}>${"★".repeat(s)}</option>`).join("")}</select></label>`;
  }
  if (f.type === "textarea") return `<label>${f.label}<textarea ${name} rows="2">${esc(v)}</textarea></label>`;
  return `<label>${f.label}<input ${name} value="${esc(v)}" placeholder="${esc(f.ph || "")}"></label>`;
}

function renderList(list) {
  const rows = state[list.key];
  const box = document.querySelector(`[data-list="${list.key}"]`);
  box.querySelector(".rep").innerHTML = rows.map((row, i) => `
    <div class="row">
      ${list.fields.map((f) => fieldHtml(list, f, row, i)).join("")}
      <div class="tools-r">
        <button type="button" data-act="up" data-l="${list.key}" data-i="${i}" ${i === 0 ? "disabled" : ""} aria-label="উপরে">▲</button>
        <button type="button" data-act="down" data-l="${list.key}" data-i="${i}" ${i === rows.length - 1 ? "disabled" : ""} aria-label="নিচে">▼</button>
        <button type="button" class="del" data-act="remove" data-l="${list.key}" data-i="${i}">মুছুন</button>
      </div>
    </div>`).join("");
  box.querySelector(".add-row").hidden = rows.length >= list.max;
}

function buildLists() {
  $("lists").innerHTML = LISTS.map((l) => `
    <section class="card" data-list="${l.key}">
      <h2>${l.title}</h2>
      ${l.hint ? `<p class="hint">${l.hint}</p>` : ""}
      <div class="rep"></div>
      <button type="button" class="add-row" data-act="add" data-l="${l.key}">${l.add}</button>
    </section>`).join("");
  LISTS.forEach(renderList);
}

$("lists").addEventListener("input", (e) => {
  const { l, i, k } = e.target.dataset;
  if (!l) return;
  state[l][i][k] = k === "stars" ? Number(e.target.value) : e.target.value;
  dirty = true;
  if (k === "icon") e.target.closest(".icon-pick").querySelector("span").innerHTML = icon(e.target.value);
});
$("lists").addEventListener("click", (e) => {
  const { act, l } = e.target.dataset;
  if (!act) return;
  const list = LISTS.find((x) => x.key === l);
  const rows = state[l];
  const i = Number(e.target.dataset.i);
  if (act === "add") rows.push(Object.fromEntries(list.fields.map((f) => [f.k, f.type === "stars" ? 5 : f.type === "icon" ? "box" : ""])));
  if (act === "remove") rows.splice(i, 1);
  if (act === "up") [rows[i - 1], rows[i]] = [rows[i], rows[i - 1]];
  if (act === "down") [rows[i + 1], rows[i]] = [rows[i], rows[i + 1]];
  dirty = true;
  renderList(list);
  if (act === "add") document.querySelector(`[data-list="${l}"] .row:last-child input, [data-list="${l}"] .row:last-child textarea`)?.focus();
});

// ---------- Photos ----------
function renderImages() {
  $("imgs").innerHTML = state.images.map((src, i) => `
    <figure>
      <img src="${esc(src)}" alt="ছবি ${bn(i + 1)}">
      ${i === 0 ? '<span class="main">প্রধান</span>' : ""}
      <div class="ctl">
        <button type="button" data-img="left" data-i="${i}" ${i === 0 ? "disabled" : ""} aria-label="বামে">◀</button>
        <button type="button" data-img="remove" data-i="${i}" aria-label="মুছুন">✕</button>
        <button type="button" data-img="right" data-i="${i}" ${i === state.images.length - 1 ? "disabled" : ""} aria-label="ডানে">▶</button>
      </div>
    </figure>`).join("") +
    (state.images.length < 12 ? `<label class="up" for="file"><span><b>+</b>ছবি যোগ করুন</span></label>` : "");
  $("og-note").hidden = !state.og_image;
}

$("imgs").addEventListener("click", (e) => {
  const act = e.target.dataset.img;
  if (!act) return;
  const i = Number(e.target.dataset.i);
  const a = state.images;
  if (act === "remove") a.splice(i, 1);
  if (act === "left") [a[i - 1], a[i]] = [a[i], a[i - 1]];
  if (act === "right") [a[i + 1], a[i]] = [a[i], a[i + 1]];
  dirty = true;
  renderImages();
});
$("og-clear").addEventListener("click", () => { state.og_image = ""; dirty = true; renderImages(); });

// Phone photos are 3–10 MB; shrink to ≤1200px JPEG (~150–300 KB) before upload.
async function shrink(file) {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1200 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * scale);
  c.height = Math.round(bmp.height * scale);
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((r) => c.toBlob(r, "image/jpeg", 0.85));
}

$("file").addEventListener("change", async (e) => {
  const files = [...e.target.files].slice(0, 12 - state.images.length);
  e.target.value = "";
  for (const [n, file] of files.entries()) {
    toast(`ছবি আপলোড হচ্ছে… (${bn(n + 1)}/${bn(files.length)})`);
    try {
      const blob = await shrink(file);
      const res = await fetch("/api/admin/images", { method: "POST", headers: { "content-type": "image/jpeg" }, body: blob });
      const out = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(out.error || "আপলোড হয়নি");
      state.images.push(out.url);
      dirty = true;
      renderImages();
    } catch (ex) {
      showError(`"${file.name}" আপলোড হয়নি: ${ex.message}`);
    }
  }
  toast("ছবি যোগ হয়েছে");
});

// ---------- Price preview, link ----------
function renderPreview() {
  const price = readTaka(form.price);
  const was = readTaka(form.compare_at || { value: "0" });
  const box = $("price-preview");
  if (!form.in_stock.checked) { box.innerHTML = '<span class="oos">স্টক শেষ: অর্ডার নেওয়া বন্ধ থাকবে</span>'; return; }
  if (!(price > 0)) { box.textContent = "বিক্রয় মূল্য লিখুন"; return; }
  const off = was > price ? Math.round((1 - price / was) * 100) : 0;
  box.innerHTML = `কাস্টমার দেখবে: <span class="pp">${taka(price)}</span>` + (off ? `<s>${taka(was)}</s><span class="off">${bn(off)}% ছাড়</span>` : "");
}

const toSlug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
function renderSlug() {
  $("slug-url").textContent = form.slug.value ? `${location.origin}/p/${form.slug.value}` : "";
}

form.addEventListener("input", (e) => {
  if (e.target.closest("#lists")) return;
  dirty = true;
  if (e.target.name === "slug") { slugTouched = true; form.slug.value = toSlug(form.slug.value); }
  if (e.target.name === "name_en" && isNew && !slugTouched) form.slug.value = toSlug(form.name_en.value);
  renderSlug();
  renderPreview();
});
form.addEventListener("change", renderPreview);

// ---------- Save / delete ----------
function showError(msg) {
  $("err").textContent = msg;
  $("err").classList.add("show");
}

function collect() {
  const out = {
    name: form.name.value,
    name_en: form.name_en.value,
    slug: form.slug.value,
    category: form.category.value,
    short: form.short.value,
    price: readTaka(form.price),
    compare_at: form.compare_at.value.trim() ? readTaka(form.compare_at) : 0,
    in_stock: form.in_stock.checked,
    active: form.active.checked,
    video: form.video.value,
    images: state.images,
    og_image: state.og_image,
    sku: state.sku,
  };
  for (const l of LISTS) out[l.key] = l.to ? l.to(state[l.key]) : state[l.key];
  return out;
}

$("save").addEventListener("click", async () => {
  $("err").classList.remove("show");
  const body = collect();
  if (!Number.isInteger(body.price) || !Number.isInteger(body.compare_at)) return showError("দামের ঘরে শুধু সংখ্যা লিখুন");
  $("save").disabled = true;
  $("save").textContent = "সেভ হচ্ছে…";
  try {
    if (isNew) {
      const out = await send("/api/admin/products", "POST", body);
      dirty = false;
      location.replace("/admin/edit?slug=" + encodeURIComponent(out.slug) + "&saved=1");
      return;
    }
    await send("/api/admin/products/" + encodeURIComponent(slugParam), "PUT", body);
    dirty = false;
    toast("সেভ হয়েছে, ওয়েবসাইটে এখন নতুন তথ্য");
  } catch (ex) {
    showError(ex.message);
  } finally {
    $("save").disabled = false;
    $("save").textContent = "সেভ করুন";
  }
});

$("del").addEventListener("click", async () => {
  if (!confirm(`"${form.name.value}" ডিলিট করবেন? এটা ফেরত আনা যাবে না। (শুধু লুকাতে চাইলে "ওয়েবসাইটে দেখাবে" বন্ধ করুন।)`)) return;
  try {
    const res = await fetch("/api/admin/products/" + encodeURIComponent(slugParam), { method: "DELETE" });
    if (!res.ok) throw new Error("ডিলিট হয়নি");
    dirty = false;
    location.href = "/admin/products";
  } catch (ex) {
    showError(ex.message);
  }
});

window.addEventListener("beforeunload", (e) => { if (dirty) { e.preventDefault(); e.returnValue = ""; } });

// ---------- Load ----------
async function init() {
  const res = await fetch("/api/admin/products");
  const { categories } = await res.json();
  $("category").innerHTML = categories.map((c) => `<option value="${esc(c.slug)}">${esc(c.name)}</option>`).join("");

  if (isNew) {
    form.price.value = "";
    form.compare_at.value = "";
  } else {
    const r = await fetch("/api/admin/products/" + encodeURIComponent(slugParam));
    if (!r.ok) { form.innerHTML = '<p class="muted" style="padding:40px 0">প্রোডাক্টটি পাওয়া যায়নি। <a href="/admin/products">তালিকায় ফিরুন</a></p>'; return; }
    const { product: p } = await r.json();
    $("ed-title").textContent = p.name;
    document.title = p.name + " | এডিট";
    for (const k of ["name", "name_en", "slug", "category", "short", "video"]) form[k].value = p[k] ?? "";
    form.price.value = p.price;
    form.compare_at.value = p.compare_at || 0;
    form.in_stock.checked = p.in_stock;
    form.active.checked = p.active;
    form.slug.readOnly = true;
    form.slug.style.opacity = ".7";
    Object.assign(state, { images: [...p.images], og_image: p.og_image || "", sku: p.sku || "" });
    for (const l of LISTS) state[l.key] = l.from ? l.from(p[l.key] || []) : structuredClone(p[l.key] || []);
    $("del").hidden = false;
  }
  buildLists();
  renderImages();
  renderSlug();
  renderPreview();
  if (new URLSearchParams(location.search).get("saved")) toast("প্রোডাক্ট তৈরি হয়েছে");
}

init();
