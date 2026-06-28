import { NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { fulfillOrder } from "@/lib/fulfill";

// Fallback confirmation used by the success page so payment completes even when
// Stripe webhooks aren't reachable (e.g. local dev). Verifies the real payment
// state with Stripe before fulfilling — never trusts the client.
export async function POST(request: Request) {
  let orderId: string | undefined;
  try {
    orderId = (await request.json()).orderId;
  } catch {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }
  if (!orderId) {
    return NextResponse.json({ error: "orderId required" }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  const { data: order } = await supabase
    .from("orders")
    .select("id, status, stripe_session_id")
    .eq("id", orderId)
    .maybeSingle();

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }
  if (order.status === "paid") {
    return NextResponse.json({ status: "paid" });
  }
  if (!order.stripe_session_id) {
    return NextResponse.json({ status: order.status });
  }

  const stripe = getStripe();
  const session = await stripe.checkout.sessions.retrieve(
    order.stripe_session_id,
  );

  if (session.payment_status === "paid") {
    await fulfillOrder(supabase, orderId);
    return NextResponse.json({ status: "paid" });
  }

  return NextResponse.json({ status: order.status });
}
