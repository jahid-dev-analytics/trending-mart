// HTTP Basic auth for the admin panel and admin API. The password lives in
// the ADMIN_PASSWORD secret (.dev.vars locally, Cloudflare dashboard live).
export async function requireAdmin({ request, env, next }) {
  const expected = env.ADMIN_PASSWORD;
  if (!expected) return new Response("ADMIN_PASSWORD is not set", { status: 500 });

  const header = request.headers.get("authorization") || "";
  const [scheme, encoded] = header.split(" ");
  if (scheme === "Basic" && encoded) {
    const [user, ...rest] = atob(encoded).split(":");
    if (user === (env.ADMIN_USER || "admin") && (await safeEqual(rest.join(":"), expected))) {
      const res = await next();
      const out = new Response(res.body, res);
      out.headers.set("cache-control", "no-store");
      out.headers.set("x-robots-tag", "noindex");
      return out;
    }
  }
  return new Response("Login required", {
    status: 401,
    headers: { "www-authenticate": 'Basic realm="Trending Mart admin", charset="UTF-8"' },
  });
}

// Constant-time comparison so the password cannot be guessed by timing.
async function safeEqual(a, b) {
  const enc = new TextEncoder();
  const [ha, hb] = await Promise.all([
    crypto.subtle.digest("SHA-256", enc.encode(a)),
    crypto.subtle.digest("SHA-256", enc.encode(b)),
  ]);
  const x = new Uint8Array(ha), y = new Uint8Array(hb);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}
