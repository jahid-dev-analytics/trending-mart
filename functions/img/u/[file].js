// GET /img/u/<id>.jpg — photos uploaded from the admin panel. Ids are never
// reused, so each photo is cached for a year at the edge and in the browser,
// and D1 is read only on the first request.
export async function onRequestGet({ params, request, env, waitUntil }) {
  const cache = caches.default;
  const hit = await cache.match(request);
  if (hit) return hit;

  const id = String(params.file).replace(/\.[a-z]+$/, "");
  if (!/^[a-f0-9]{20}$/.test(id)) return new Response("Not found", { status: 404 });

  const row = await env.DB.prepare("SELECT mime, data FROM images WHERE id = ?").bind(id).first();
  if (!row) return new Response("Not found", { status: 404 });

  const bin = atob(row.data);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);

  const res = new Response(bytes, {
    headers: { "content-type": row.mime, "cache-control": "public, max-age=31536000, immutable" },
  });
  waitUntil(cache.put(request, res.clone()));
  return res;
}
