import { listOrders } from "./modules/orders/service.js";
import { getOrderItems } from "./modules/orders/service.js";

async function run() {
  console.log("── orders_list ──────────────────────────────");
  const list = await listOrders({ page_number: 1, page_size: 10 });

  for (const o of list.orders) {
    console.log(`  #${o.number} ${o.id}  [${o.status}]  ${o.customer_name}  ${o.starts_at} → ${o.stops_at}`);
  }

  if (!list.orders.length) {
    console.log("  (no orders)");
    return;
  }

  console.log("\n── orders_get_items ─────────────────────────");
  for (const o of list.orders) {
    const result = await getOrderItems({ order_id: o.id });
    console.log(`\nOrder #${result.order_number} — ${result.customer_name ?? "(no customer)"}`);
    console.log(`  Status: ${result.status}  |  ${result.starts_at} → ${result.stops_at}`);
    for (const item of result.items) {
      const photo = item.photo_url ? "📷" : "  ";
      console.log(`  ${photo} ${item.quantity}x  ${item.title}  [${item.sku ?? "-"}]`);
    }
  }
}

run().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
