// PATCH /api/admin/orders/:id  { status?, admin_note? }
import { json, STATUSES } from "../../../../lib/catalog.js";

export async function onRequestPatch({ params, request, env }) {
  const id = Number(params.id);
  const body = await request.json().catch(() => ({}));
  const sets = [];
  const args = [];
  if (body.status !== undefined) {
    if (!STATUSES.includes(body.status)) return json({ error: "bad status" }, 422);
    sets.push("status = ?"); args.push(body.status);
  }
  if (body.admin_note !== undefined) {
    sets.push("admin_note = ?"); args.push(String(body.admin_note).slice(0, 500));
  }
  if (!sets.length || !Number.isInteger(id)) return json({ error: "nothing to update" }, 400);

  sets.push("updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now')");
  const row = await env.DB.prepare(`UPDATE orders SET ${sets.join(", ")} WHERE id = ? RETURNING id, status, admin_note`)
    .bind(...args, id).first();
  return row ? json(row) : json({ error: "not found" }, 404);
}
