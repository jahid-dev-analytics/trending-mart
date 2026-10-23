// Helpers shared by the admin pages.
import { toLatinDigits } from "./site.js";

export function toast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove("show"), 1800);
}

// Accepts "1290", "১২৯০" or "1,290"; returns NaN for anything else.
export const readTaka = (input) => {
  const v = toLatinDigits(input.value).replace(/[,\s৳]/g, "");
  return /^\d+$/.test(v) ? Number(v) : NaN;
};

export async function send(url, method, body) {
  const res = await fetch(url, { method, headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const out = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(out.error || "সেভ হয়নি (" + res.status + ")");
  return out;
}
