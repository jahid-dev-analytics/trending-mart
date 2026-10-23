// GET /api/admin/orders?status=new        → JSON list for the admin panel
// GET /api/admin/orders?format=csv        → spreadsheet download (Excel / courier upload)
// Only the area labels are used here, and those never change in the admin.
import { baseSettings as settings, json, STATUSES } from "../../../lib/catalog.js";

export async function onRequestGet({ request, env }) {
  const q = new URL(request.url).searchParams;
  const status = STATUSES.includes(q.get("status")) ? q.get("status") : null;
  const search = (q.get("q") || "").trim().slice(0, 40);

  const where = [];
  const args = [];
  if (status) { where.push("status = ?"); args.push(status); }
  if (search) { where.push("(phone LIKE ? OR name LIKE ? OR order_no LIKE ?)"); args.push(`%${search}%`, `%${search}%`, `%${search}%`); }
  const sql = `SELECT * FROM orders ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY id DESC LIMIT 500`;

  const [{ results }, counts] = await Promise.all([
    env.DB.prepare(sql).bind(...args).all(),
    env.DB.prepare("SELECT status, COUNT(*) AS n FROM orders GROUP BY status").all(),
  ]);
  const orders = results.map((r) => ({ ...r, items: JSON.parse(r.items_json), items_json: undefined }));

  if (q.get("format") === "csv") return csv(orders);

  return json({
    orders,
    counts: Object.fromEntries(counts.results.map((c) => [c.status, c.n])),
    shipping: settings.shipping,
  });
}

function csv(orders) {
  const cols = ["order_no", "created_at", "status", "name", "phone", "address", "area", "items", "subtotal", "delivery", "total", "note", "admin_note", "source", "campaign"];
  const cell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const rows = orders.map((o) =>
    cols.map((c) =>
      cell(c === "items" ? o.items.map((i) => `${i.name} x${i.qty}`).join("; ")
        : c === "area" ? settings.shipping[o.area]?.label || o.area
        : o[c])
    ).join(",")
  );
  // BOM so Excel opens Bangla text correctly.
  const body = "﻿" + [cols.join(","), ...rows].join("\r\n");
  const date = new Date().toISOString().slice(0, 10);
  return new Response(body, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="orders-${date}.csv"`,
    },
  });
}
