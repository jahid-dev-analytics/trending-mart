import { bn, taka, esc, toLatinDigits } from "./site.js";

const $ = (id) => document.getElementById(id);

function toast(msg) {
  const t = $("toast");
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 1800);
}

// Accepts "1290", "১২৯০" or "1,290"; returns NaN for anything else.
const readTaka = (input) => {
  const v = toLatinDigits(input.value).replace(/[,\s৳]/g, "");
  return /^\d+$/.test(v) ? Number(v) : NaN;
};

async function save(body, errBox, btn) {
  errBox.classList.remove("show");
  btn.disabled = true;
  try {
    const res = await fetch("/api/admin/products", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    const out = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(out.error || "সেভ হয়নি (" + res.status + ")");
    toast("সেভ হয়েছে, ওয়েবসাইটে এখন নতুন দাম");
    return true;
  } catch (e) {
    errBox.textContent = e.message === "Failed to fetch" ? "ইন্টারনেট সংযোগ চেক করুন" : e.message;
    errBox.classList.add("show");
    return false;
  } finally {
    btn.disabled = false;
  }
}

function productCard(p) {
  return `
    <form class="pcard" data-slug="${esc(p.slug)}" novalidate>
      <div class="pc-top">
        <img src="${esc(p.image)}" alt="">
        <div><b>${esc(p.name)}</b><a href="/p/${esc(p.slug)}" target="_blank" rel="noopener">ওয়েবসাইটে দেখুন ↗</a></div>
      </div>
      <label class="pfield">বিক্রয় মূল্য (টাকা)
        <small>কাস্টমার এই দামে কিনবে</small>
        <input name="price" inputmode="numeric" autocomplete="off" value="${p.price}">
      </label>
      <label class="pfield">আগের দাম (টাকা)
        <small>দামের উপর দাগ কেটে দেখানো হয়। ছাড় দেখাতে না চাইলে ০ দিন।</small>
        <input name="compare_at" inputmode="numeric" autocomplete="off" value="${p.compare_at}">
      </label>
      <label class="switch"><input type="checkbox" name="in_stock" ${p.in_stock ? "checked" : ""}> স্টকে আছে</label>
      <div class="preview" aria-live="polite"></div>
      <p class="perr" role="alert"></p>
      <button class="btn btn-block" type="submit">সেভ করুন</button>
    </form>`;
}

function renderPreview(form) {
  const price = readTaka(form.price);
  const was = readTaka(form.compare_at);
  const box = form.querySelector(".preview");
  if (!form.in_stock.checked) {
    box.innerHTML = '<span class="oos">স্টক শেষ: ওয়েবসাইটে অর্ডার বন্ধ থাকবে</span>';
    return;
  }
  if (!(price > 0)) { box.textContent = "সঠিক দাম লিখুন"; return; }
  const off = was > price ? Math.round((1 - price / was) * 100) : 0;
  box.innerHTML = `কাস্টমার দেখবে: <span class="pp">${taka(price)}</span>` +
    (off ? `<s>${taka(was)}</s><span class="off">${bn(off)}% ছাড়</span>` : "");
}

function shippingForm(shipping) {
  const form = $("shipping");
  form.innerHTML = Object.entries(shipping).map(([key, a]) => `
      <label class="pfield">${esc(a.label)} (টাকা)
        <input name="${esc(key)}" inputmode="numeric" autocomplete="off" value="${a.fee}">
      </label>`).join("") +
    `<p class="perr" role="alert"></p><button class="btn btn-block" type="submit">সেভ করুন</button>`;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fees = {};
    for (const key of Object.keys(shipping)) fees[key] = readTaka(form.elements[key]);
    const err = form.querySelector(".perr");
    if (Object.values(fees).some((f) => !Number.isInteger(f))) {
      err.textContent = "শুধু সংখ্যা লিখুন";
      err.classList.add("show");
      return;
    }
    save({ shipping: fees }, err, form.querySelector("button"));
  });
}

async function load() {
  const res = await fetch("/api/admin/products");
  if (!res.ok) { $("products").innerHTML = `<p class="muted">লোড হয়নি (${res.status})</p>`; return; }
  const { products, shipping } = await res.json();

  $("products").innerHTML = products.map(productCard).join("");
  document.querySelectorAll("#products .pcard").forEach((form) => {
    renderPreview(form);
    form.addEventListener("input", () => renderPreview(form));
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const price = readTaka(form.price);
      const was = readTaka(form.compare_at);
      const err = form.querySelector(".perr");
      if (!Number.isInteger(price) || !Number.isInteger(was)) {
        err.textContent = "শুধু সংখ্যা লিখুন";
        err.classList.add("show");
        return;
      }
      save({ product: { slug: form.dataset.slug, price, compare_at: was, in_stock: form.in_stock.checked } }, err, form.querySelector("button"));
    });
  });

  shippingForm(shipping);
}

load();
