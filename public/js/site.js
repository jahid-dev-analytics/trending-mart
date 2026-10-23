// Shared helpers for every page. Settings come from /api/catalog (or are
// injected into the product page by functions/p/[slug].js).

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";

export const bn = (n) => String(n).replace(/\d/g, (d) => BN_DIGITS[d]);
export const taka = (n) => "৳" + bn(Number(n).toLocaleString("en-IN"));

// Bangla digits typed into a phone field become English digits.
export const toLatinDigits = (s) => s.replace(/[০-৯]/g, (d) => BN_DIGITS.indexOf(d));

export const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export const ICONS = {
  hand: '<path d="M18 11V6a2 2 0 0 0-4 0M14 10V4a2 2 0 0 0-4 0v2M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.9-5.9-2.4L2.9 16a2 2 0 0 1 3-2.6L8 15"/>',
  orbit: '<circle cx="12" cy="12" r="3"/><path d="M20.2 7.8A9 9 0 1 0 21 12"/><path d="m21 3-.8 4.8L15.5 7"/>',
  light: '<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.1V17h6v-.2c0-.8.4-1.6 1-2.1A7 7 0 0 0 12 2Z"/>',
  battery: '<rect x="2" y="7" width="16" height="10" rx="2"/><path d="M22 11v2M7 10l-2 3h4l-2 3"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
  truck: '<path d="M10 17h4V5H2v12h3M20 17h2v-3.3a1 1 0 0 0-.2-.6L19 9.5a1 1 0 0 0-.8-.5H14"/><circle cx="7.5" cy="17.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
  cash: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z"/>',
  box: '<path d="M21 8 12 3 3 8v8l9 5 9-5V8Z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
};

export const icon = (name) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.box}</svg>`;

// --- Analytics ------------------------------------------------------------
// Every event goes to window.dataLayer in GA4 ecommerce shape. Meta Pixel and
// TikTok Pixel are configured INSIDE the GTM container, not hard-coded here.
window.dataLayer = window.dataLayer || [];

export function loadGTM(id) {
  if (!id || window.__gtm) return;
  window.__gtm = true;
  window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
  const s = document.createElement("script");
  s.async = true;
  s.src = "https://www.googletagmanager.com/gtm.js?id=" + encodeURIComponent(id);
  document.head.appendChild(s);
}

export function track(event, ecommerce) {
  window.dataLayer.push({ ecommerce: null });
  window.dataLayer.push({ event, ecommerce });
}

export const gaItem = (p, qty = 1) => ({
  item_id: p.sku || p.slug,
  item_name: p.name_en || p.name,
  item_category: p.category,
  price: p.price,
  quantity: qty,
});

// Remember where the visitor came from (facebook / instagram / tiktok) so
// each order records its source. Kept per tab only.
export function captureSource() {
  try {
    const q = new URLSearchParams(location.search);
    const fromClickId = q.get("fbclid") ? "facebook" : q.get("ttclid") ? "tiktok" : "";
    const src = q.get("utm_source") || fromClickId;
    if (src) sessionStorage.setItem("tm_src", JSON.stringify({ source: src, campaign: q.get("utm_campaign") || "" }));
  } catch {}
}
export function getSource() {
  try { return JSON.parse(sessionStorage.getItem("tm_src")) || {}; } catch { return {}; }
}

// --- Shared chrome ---------------------------------------------------------
export function renderChrome(settings) {
  const head = document.querySelector("[data-header]");
  if (head) {
    head.innerHTML = `
      <div class="wrap">
        <a class="logo" href="/"><span class="logo-mark"></span>${esc(settings.brand)}</a>
        <a class="call-btn" href="tel:${esc(settings.phone)}">${icon("phone")}<span>${bn(settings.phone)}</span></a>
      </div>`;
  }
  const foot = document.querySelector("[data-footer]");
  if (foot) {
    const social = [["facebook", "Facebook"], ["instagram", "Instagram"], ["tiktok", "TikTok"]]
      .filter(([k]) => settings[k])
      .map(([k, label]) => `<a href="${esc(settings[k])}" target="_blank" rel="noopener">${label}</a>`)
      .join("");
    foot.innerHTML = `
      <div class="wrap">
        <div>© ${bn(new Date().getFullYear())} ${esc(settings.brand)} · ফোন: <a href="tel:${esc(settings.phone)}">${bn(settings.phone)}</a></div>
        <div class="social">${social}</div>
      </div>`;
  }
  loadGTM(settings.gtm_id);
  captureSource();
}
