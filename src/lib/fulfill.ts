import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

// Marks an order paid and decrements stock. Idempotent: a paid order is a no-op.
export async function fulfillOrder(
  supabase: SupabaseClient,
  orderId: string,
): Promise<void> {
  const { data: order } = await supabase
    .from("orders")
    .select("id, status")
    .eq("id", orderId)
    .maybeSingle();

  if (!order || order.status === "paid") return;

  const { data: items } = await supabase
    .from("order_items")
    .select("book_id, quantity")
    .eq("order_id", orderId);

  for (const item of items ?? []) {
    if (item.book_id) {
      await supabase.rpc("decrement_stock", {
        p_book_id: item.book_id,
        p_qty: item.quantity,
      });
    }
  }

  await supabase.from("orders").update({ status: "paid" }).eq("id", orderId);
}
