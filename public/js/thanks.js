import { bn, taka, esc, renderChrome, track } from "./site.js";

const { settings, products } = await (await fetch("/api/catalog")).json();
renderChrome(settings);

const orderNo = new URLSearchParams(location.search).get("o") || "";
document.getElementById("order-no").textContent = orderNo || "—";

let order = null;
try { order = JSON.parse(sessionStorage.getItem("tm_last_order")); } catch {}

if (order && order.order_no === orderNo) {
  const box = document.getElementById("summary");
  box.innerHTML = order.items
    .map((i) => `<div><span>${esc(i.name)} × ${bn(i.qty)}</span><span>${taka(i.price * i.qty)}</span></div>`)
    .join("") +
    `<div><span>ডেলিভারি চার্জ</span><span>${taka(order.delivery)}</span></div>
     <div class="total"><span>সর্বমোট (ডেলিভারির সময় দিবেন)</span><span>${taka(order.total)}</span></div>`;
  box.hidden = false;

  // Fire purchase once per order, even if the page is refreshed.
  const key = "tm_tracked_" + order.order_no;
  if (!sessionStorage.getItem(key)) {
    sessionStorage.setItem(key, "1");
    track("purchase", {
      transaction_id: order.order_no,
      currency: "BDT",
      value: order.subtotal,
      shipping: order.delivery,
      items: order.items.map((i) => {
        const p = products.find((x) => x.slug === i.slug) || {};
        return { item_id: p.sku || i.slug, item_name: p.name_en || i.name, item_category: p.category, price: i.price, quantity: i.qty };
      }),
    });
  }
}
