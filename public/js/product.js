import { bn, taka, esc, icon, toLatinDigits, renderChrome, track, gaItem, getSource } from "./site.js";

const data = JSON.parse(document.getElementById("page-data").textContent || "{}");
const { settings, product: p } = data;

if (!p) {
  document.getElementById("product").innerHTML =
    '<div class="wrap" style="padding:80px 0;text-align:center"><h1>পণ্যটি পাওয়া যায়নি</h1><p><a href="/">সব পণ্য দেখুন</a></p></div>';
} else {
  renderChrome(settings);
  renderProduct();
  setupOrderForm();
  track("view_item", { currency: "BDT", value: p.price, items: [gaItem(p)] });
}

function renderProduct() {
  const off = p.compare_at > p.price ? Math.round((1 - p.price / p.compare_at) * 100) : 0;
  const cat = (data.categories || []).find((c) => c.slug === p.category);

  const thumbs = p.images.length > 1
    ? `<div class="thumbs">${p.images.map((src, i) =>
        `<button type="button" data-i="${i}" aria-current="${i === 0}" aria-label="ছবি ${bn(i + 1)}"><img src="${esc(src)}" alt="" loading="lazy"></button>`).join("")}</div>`
    : "";

  const sec = (cond, html) => (cond ? html : "");

  document.getElementById("product").innerHTML = `
    <section class="p-hero">
      <div class="wrap">
        <div class="gallery">
          <div class="gallery-main">
            <img id="main-img" src="${esc(p.images[0])}" alt="${esc(p.name)}" width="600" height="600" fetchpriority="high">
            ${off ? `<span class="badge-off">${bn(off)}% ছাড়</span>` : ""}
          </div>
          ${thumbs}
        </div>
        <div class="p-info">
          ${cat ? `<span class="cat">${esc(cat.name)}</span>` : ""}
          <h1>${esc(p.name)}</h1>
          <p class="lede">${esc(p.short)}</p>
          <div class="stock ${p.in_stock ? "" : "out"}">${p.in_stock ? "স্টকে আছে" : "স্টক শেষ"}</div>
          <div class="price-row">
            <span class="price">${taka(p.price)}</span>
            ${p.compare_at > p.price ? `<span class="compare">${taka(p.compare_at)}</span><span class="save">${taka(p.compare_at - p.price)} সাশ্রয়</span>` : ""}
          </div>
          ${p.in_stock ? `<a class="btn btn-block" href="#order">${icon("box")} এখনই অর্ডার করুন</a>` : ""}
          <ul class="trust">
            <li>${icon("cash")}ক্যাশ অন ডেলিভারি</li>
            <li>${icon("truck")}সারা বাংলাদেশে ডেলিভারি</li>
            <li>${icon("check")}দেখে তারপর টাকা</li>
            <li>${icon("phone")}কল করলেই সাপোর্ট</li>
          </ul>
        </div>
      </div>
    </section>

    ${sec(p.video, `
    <section class="block">
      <div class="wrap">
        <div class="section-head"><h2>ভিডিওতে দেখুন</h2></div>
        <div class="video-box">${/^https?:\/\//.test(p.video) && !/\.mp4($|\?)/.test(p.video)
          ? `<iframe src="${esc(p.video)}" allow="autoplay; encrypted-media" allowfullscreen loading="lazy" title="${esc(p.name)}"></iframe>`
          : `<video src="${esc(p.video)}" controls playsinline preload="metadata"></video>`}</div>
      </div>
    </section>`)}

    ${sec(p.features?.length, `
    <section class="block">
      <div class="wrap">
        <div class="section-head"><h2>কেন সবাই <span class="grad-text">পছন্দ করছে</span></h2></div>
        <div class="features">${p.features.map((f) => `
          <div class="feature"><div class="ico">${icon(f.icon)}</div><h3>${esc(f.title)}</h3><p>${esc(f.text)}</p></div>`).join("")}
        </div>
      </div>
    </section>`)}

    ${sec(p.steps?.length, `
    <section class="block">
      <div class="wrap">
        <div class="section-head"><h2>কিভাবে খেলবেন</h2></div>
        <div class="steps">${p.steps.map((s) => `<div class="step"><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></div>`).join("")}</div>
      </div>
    </section>`)}

    ${sec(p.specs?.length || p.in_box?.length, `
    <section class="block">
      <div class="wrap two-col">
        ${sec(p.specs?.length, `<div class="panel"><h3>স্পেসিফিকেশন</h3><table class="specs">${p.specs.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join("")}</table></div>`)}
        ${sec(p.in_box?.length, `<div class="panel"><h3>বক্সে যা পাবেন</h3><ul class="box-list">${p.in_box.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>`)}
      </div>
    </section>`)}

    ${sec(p.reviews?.length, `
    <section class="block">
      <div class="wrap">
        <div class="section-head"><h2>ক্রেতাদের মতামত</h2></div>
        <div class="reviews">${p.reviews.map((r) => `
          <div class="review"><div class="stars">${"★".repeat(r.stars || 5)}</div><p>${esc(r.text)}</p><b>${esc(r.name)}</b>${r.city ? ` <span class="muted">· ${esc(r.city)}</span>` : ""}</div>`).join("")}
        </div>
      </div>
    </section>`)}`;

  document.querySelectorAll(".thumbs button").forEach((b) =>
    b.addEventListener("click", () => {
      document.getElementById("main-img").src = p.images[b.dataset.i];
      document.querySelectorAll(".thumbs button").forEach((x) => x.setAttribute("aria-current", x === b));
    })
  );

  if (p.faq?.length) {
    document.getElementById("faq").innerHTML = p.faq
      .map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`)
      .join("");
    document.getElementById("faq-block").hidden = false;
  }
}

function setupOrderForm() {
  const form = document.getElementById("order-form");
  const orderSec = document.getElementById("order");
  const sticky = document.getElementById("sticky");
  if (!p.in_stock) {
    document.body.classList.remove("has-sticky");
    return;
  }
  orderSec.hidden = false;
  sticky.hidden = false;
  document.getElementById("sticky-price").innerHTML = `${taka(p.price)}<small>ক্যাশ অন ডেলিভারি</small>`;

  // Hide the sticky bar while the form itself is on screen.
  new IntersectionObserver(([e]) => sticky.classList.toggle("hide", e.isIntersecting), { threshold: 0.15 }).observe(orderSec);

  const areas = settings.shipping;
  document.getElementById("areas").innerHTML = Object.entries(areas)
    .map(([key, a], i) => `
      <label class="choice"><input type="radio" name="area" value="${key}" ${i === 0 ? "checked" : ""}>
        <span><b>${esc(a.label)}</b><small>ডেলিভারি ${taka(a.fee)}</small></span></label>`)
    .join("");

  let qty = 1;
  const max = settings.max_qty || 5;
  const qtyOut = document.getElementById("qty");

  const totals = () => {
    const area = form.area.value;
    const sub = p.price * qty;
    const ship = areas[area].fee;
    return { sub, ship, total: sub + ship };
  };
  const renderSummary = () => {
    const t = totals();
    qtyOut.textContent = bn(qty);
    document.getElementById("summary").innerHTML = `
      <div><span>${esc(p.name)} × ${bn(qty)}</span><span>${taka(t.sub)}</span></div>
      <div><span>ডেলিভারি চার্জ</span><span>${taka(t.ship)}</span></div>
      <div class="total"><span>সর্বমোট</span><span>${taka(t.total)}</span></div>`;
  };
  form.addEventListener("change", renderSummary);
  form.querySelectorAll("[data-q]").forEach((b) =>
    b.addEventListener("click", () => {
      qty = Math.min(max, Math.max(1, qty + Number(b.dataset.q)));
      renderSummary();
    })
  );
  renderSummary();

  let began = false;
  form.addEventListener("focusin", () => {
    if (began) return;
    began = true;
    track("begin_checkout", { currency: "BDT", value: p.price * qty, items: [gaItem(p, qty)] });
  });

  const phoneOk = (v) => /^01[3-9]\d{8}$/.test(v);
  const check = (input, ok) => {
    input.closest(".field").classList.toggle("invalid", !ok);
    return ok;
  };
  form.phone.addEventListener("input", () => {
    const v = toLatinDigits(form.phone.value).replace(/[^\d+]/g, "");
    if (v !== form.phone.value) form.phone.value = v;
  });

  const errBox = document.getElementById("form-error");
  const btn = document.getElementById("submit");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    errBox.classList.remove("show");
    const phone = form.phone.value.replace(/^\+?88/, "");
    const ok = [
      check(form.name, form.name.value.trim().length >= 2),
      check(form.phone, phoneOk(phone)),
      check(form.address, form.address.value.trim().length >= 8),
    ].every(Boolean);
    if (!ok) {
      form.querySelector(".invalid input, .invalid textarea")?.focus();
      return;
    }

    btn.disabled = true;
    btn.textContent = "অর্ডার হচ্ছে…";
    const src = getSource();
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: form.name.value.trim(),
          phone,
          address: form.address.value.trim(),
          area: form.area.value,
          note: form.note.value.trim(),
          website: form.website.value,
          items: [{ slug: p.slug, qty }],
          source: src.source || "",
          campaign: src.campaign || "",
        }),
      });
      const out = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(out.error || "অর্ডার নেওয়া যায়নি। আবার চেষ্টা করুন।");

      sessionStorage.setItem("tm_last_order", JSON.stringify(out.order));
      location.href = "/thanks?o=" + encodeURIComponent(out.order.order_no);
    } catch (err) {
      errBox.textContent = err.message === "Failed to fetch" ? "ইন্টারনেট সংযোগ চেক করে আবার চেষ্টা করুন।" : err.message;
      errBox.classList.add("show");
      errBox.scrollIntoView({ behavior: "smooth", block: "center" });
      btn.disabled = false;
      btn.textContent = "অর্ডার কনফার্ম করুন";
    }
  });
}
