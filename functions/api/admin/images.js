// POST /api/admin/images  (body = the image file itself) → { url: "/img/u/<id>.jpg" }
// The admin editor shrinks photos to ≤1200px JPEG before uploading, so they
// fit comfortably in a D1 row; nothing extra (R2, card on file) is needed.
import { json } from "../../../lib/catalog.js";
import { imageUrl } from "../../../lib/products.js";

const TYPES = ["image/jpeg", "image/webp", "image/png"];
const MAX = 1_400_000; // bytes, stays under D1's 2 MB row limit once base64-encoded

export async function onRequestPost({ request, env }) {
  const mime = (request.headers.get("content-type") || "").split(";")[0].trim();
  if (!TYPES.includes(mime)) return json({ error: "শুধু JPG, PNG বা WebP ছবি দিন" }, 415);

  const bytes = new Uint8Array(await request.arrayBuffer());
  if (!bytes.length) return json({ error: "ছবি পাওয়া যায়নি" }, 400);
  if (bytes.length > MAX) return json({ error: "ছবিটা অনেক বড়। ছোট ছবি দিন।" }, 413);

  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));

  const id = crypto.randomUUID().replace(/-/g, "").slice(0, 20);
  await env.DB.prepare("INSERT INTO images (id, mime, data, size) VALUES (?, ?, ?, ?)")
    .bind(id, mime, btoa(bin), bytes.length).run();

  return json({ url: imageUrl(id, mime) }, 201);
}
