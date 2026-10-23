import { bn, taka, esc } from "./site.js";

const STATUS = {
  new:       { label: "নতুন",        color: "#2de2ff" },
  confirmed: { label: "কনফার্মড",    color: "#8b5cff" },
  shipped:   { label: "কুরিয়ারে",     color: "#ffd166" },
  delivered: { label: "ডেলিভারড",    color: "#3ddc97" },
  cancelled: { label: "বাতিল",       color: "#ff5c7a" },
  returned:  { label: "রিটার্ন",      color: "#ff8f5c" },
};

let filter = "new";
let shipping = {};
const $ = (id) => document.getElementById(id);

const fmtTime = (iso) =>
  new Date(iso).toLocaleString("bn-BD", { timeZone: "Asia/Dhaka", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

function toast(msg) {
  const t = $("toast");
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 1600);
}

async function load() {
  const q = new URLSearchParams();
  if (filter !== "all") q.set("status", filter);
  const s = $("search").value.trim();
  if (s) q.set("q", s);
  const res = await fetch("/api/admin/orders?" + q);
  if (!res.ok) { $("orders").innerHTML = `<p class="empty">লোড হয়নি (${res.status})</p>`; return; }
  const data = await res.json();
  shipping = data.shipping;
  renderTabs(data.counts);
  renderOrders(data.orders);
}

function renderTabs(counts) {
  const all = Object.values(counts).reduce((a, b) => a + b, 0);
  const tabs = [["all", "সব", all], ...Object.entries(STATUS).map(([k, v]) => [k, v.label, counts[k] || 0])];
  $("tabs").innerHTML = tabs
    .map(([k, label, n]) => `<button type="button" data-f="${k}" aria-pressed="${filter === k}">${label}<b>${bn(n)}</b></button>`)
    .join("");
}

function renderOrders(orders) {
  if (!orders.length) { $("orders").innerHTML = '<p class="empty">এই তালিকায় কোনো অর্ডার নেই</p>'; return; }
  $("orders").innerHTML = orders.map((o) => `
    <article class="o" style="--st:${STATUS[o.status]?.color}" data-id="${o.id}">
      <div class="o-top"><span class="o-no">${esc(o.order_no)}</span><span class="o-time">${fmtTime(o.created_at)}</span></div>
      <div class="o-name">${esc(o.name)}</div>
      <a class="tel" href="tel:${esc(o.phone)}">📞 ${esc(o.phone)}</a>
      <div class="o-addr">${esc(o.address)} · <b>${esc(shipping[o.area]?.label || o.area)}</b></div>
      ${o.note ? `<div class="o-meta">📝 ${esc(o.note)}</div>` : ""}
      <div class="o-items">
        ${o.items.map((i) => `<div><span>${esc(i.name)} × ${bn(i.qty)}</span><span>${taka(i.price * i.qty)}</span></div>`).join("")}
        <div><span>ডেলিভারি</span><span>${taka(o.delivery)}</span></div>
        <div class="o-total"><span>COD আদায়</span><span>${taka(o.total)}</span></div>
      </div>
      ${o.source ? `<div class="o-meta">সোর্স: ${esc(o.source)}${o.campaign ? " · " + esc(o.campaign) : ""}</div>` : ""}
      <div class="o-actions">
        <select data-act="status" aria-label="স্ট্যাটাস">${Object.entries(STATUS).map(([k, v]) => `<option value="${k}" ${k === o.status ? "selected" : ""}>${v.label}</option>`).join("")}</select>
        <button type="button" data-act="copy">কপি</button>
      </div>
      <input class="o-note" data-act="note" placeholder="নিজের নোট (যেমন: কুরিয়ার ট্র্যাকিং নম্বর)" value="${esc(o.admin_note || "")}">
    </article>`).join("");
}

async function patch(id, body) {
  const res = await fetch("/api/admin/orders/" + id, {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  toast(res.ok ? "সেভ হয়েছে" : "সেভ হয়নি");
  return res.ok;
}

$("tabs").addEventListener("click", (e) => {
  const b = e.target.closest("[data-f]");
  if (!b) return;
  filter = b.dataset.f;
  load();
});

$("orders").addEventListener("change", async (e) => {
  const card = e.target.closest(".o");
  if (!card) return;
  if (e.target.dataset.act === "status") {
    if (await patch(card.dataset.id, { status: e.target.value })) load();
  } else if (e.target.dataset.act === "note") {
    patch(card.dataset.id, { admin_note: e.target.value });
  }
});

// Copy name/phone/address/COD amount in one go, ready to paste into a courier booking.
$("orders").addEventListener("click", async (e) => {
  if (e.target.dataset.act !== "copy") return;
  const c = e.target.closest(".o");
  const text = [
    c.querySelector(".o-name").textContent,
    c.querySelector(".tel").textContent.replace("📞", "").trim(),
    c.querySelector(".o-addr").textContent,
    "COD: " + c.querySelector(".o-total span:last-child").textContent,
  ].join("\n");
  try { await navigator.clipboard.writeText(text); toast("কপি হয়েছে"); } catch { toast("কপি হয়নি"); }
});

let timer;
$("search").addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(load, 300); });
$("refresh").addEventListener("click", load);

load();
