// POST /api/orders — the order form on every product page posts here.
// The browser sends only what the customer chose; prices, delivery charge and
// totals are recalculated on the server (data/*.json + admin price edits) so
// nobody can edit the price.
import { loadCatalog, json } from "../../lib/catalog.js";

const PHONE_RE = /^01[3-9]\d{8}$/;
const clean = (v, max) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);

export async function onRequestPost({ request, env, waitUntil }) {
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "ভুল রিকোয়েস্ট" }, 400);
  }

  // Honeypot: real people never fill the hidden "website" field.
  if (body.website) return json({ order: { order_no: "TM-0", items: [], subtotal: 0, delivery: 0, total: 0 } });

  const { settings, findProduct } = await loadCatalog(env);

  const name = clean(body.name, 80);
  const phone = clean(body.phone, 20).replace(/^\+?88/, "").replace(/\D/g, "");
  const address = clean(body.address, 300);
  const note = clean(body.note, 200);
  const area = settings.shipping[body.area] ? body.area : null;

  if (name.length < 2) return json({ error: "নাম লিখুন" }, 422);
  if (!PHONE_RE.test(phone)) return json({ error: "সঠিক মোবাইল নম্বর দিন" }, 422);
  if (address.length < 8) return json({ error: "পুরো ঠিকানা লিখুন" }, 422);
  if (!area) return json({ error: "ডেলিভারি এলাকা বেছে নিন" }, 422);

  const maxQty = settings.max_qty || 5;
  const items = [];
  for (const it of Array.isArray(body.items) ? body.items.slice(0, 20) : []) {
    const p = findProduct(it?.slug);
    const qty = Math.floor(Number(it?.qty));
    if (!p || !p.in_stock || !(qty >= 1 && qty <= maxQty)) {
      return json({ error: "পণ্যটি এখন অর্ডার করা যাচ্ছে না" }, 422);
    }
    items.push({ slug: p.slug, sku: p.sku, name: p.name, price: p.price, qty });
  }
  if (!items.length) return json({ error: "কোনো পণ্য নেই" }, 422);

  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const delivery = settings.shipping[area].fee;
  const total = subtotal + delivery;
  const itemsJson = JSON.stringify(items);

  const ip = request.headers.get("cf-connecting-ip") || "";
  const db = env.DB;

  // A double-tap on the submit button returns the same order, not a second one.
  const dup = await db
    .prepare(`SELECT * FROM orders WHERE phone = ? AND items_json = ? AND created_at > strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-10 minutes') ORDER BY id DESC LIMIT 1`)
    .bind(phone, itemsJson)
    .first();
  if (dup) return json({ order: publicOrder(dup) });

  // Basic flood protection: at most 5 orders per hour from one connection.
  if (ip) {
    const { n } = await db
      .prepare(`SELECT COUNT(*) AS n FROM orders WHERE ip = ? AND created_at > strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-1 hour')`)
      .bind(ip)
      .first();
    if (n >= 5) return json({ error: "অনেকগুলো অর্ডার হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন বা আমাদের ফোন করুন।" }, 429);
  }

  const row = await db
    .prepare(
      `INSERT INTO orders (name, phone, address, area, note, items_json, subtotal, delivery, total, source, campaign, ip, user_agent)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`
    )
    .bind(name, phone, address, area, note, itemsJson, subtotal, delivery, total,
      clean(body.source, 40), clean(body.campaign, 80), ip, clean(request.headers.get("user-agent"), 200))
    .first();

  const orderNo = "TM-" + (1000 + row.id);
  await db.prepare("UPDATE orders SET order_no = ? WHERE id = ?").bind(orderNo, row.id).run();

  const order = { order_no: orderNo, items, subtotal, delivery, total };
  waitUntil(notifyTelegram(env, { ...order, name, phone, address, note, area_label: settings.shipping[area].label, source: clean(body.source, 40) }));

  return json({ order }, 201);
}

function publicOrder(r) {
  return { order_no: r.order_no, items: JSON.parse(r.items_json), subtotal: r.subtotal, delivery: r.delivery, total: r.total };
}

// Optional instant alert on your phone. Set TELEGRAM_BOT_TOKEN and
// TELEGRAM_CHAT_ID to turn it on; without them this does nothing.
async function notifyTelegram(env, o) {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) return;
  const lines = [
    `🛒 নতুন অর্ডার ${o.order_no}`,
    ...o.items.map((i) => `• ${i.name} × ${i.qty}`),
    `মোট: ৳${o.total} (${o.area_label})`,
    `👤 ${o.name}`,
    `📞 ${o.phone}`,
    `📍 ${o.address}`,
    o.note ? `📝 ${o.note}` : "",
    o.source ? `সোর্স: ${o.source}` : "",
  ].filter(Boolean);
  try {
    await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text: lines.join("\n") }),
    });
  } catch {}
}
