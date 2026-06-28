"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCart } from "@/lib/cart";

function SuccessInner() {
  const params = useSearchParams();
  const orderId = params.get("order_id");
  const { clear } = useCart();
  const [status, setStatus] = useState<"checking" | "paid" | "pending">(
    "checking",
  );

  useEffect(() => {
    clear();
    let cancelled = false;
    async function confirm(): Promise<"paid" | "pending"> {
      if (!orderId) return "pending";
      try {
        const res = await fetch("/api/orders/confirm", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId }),
        });
        const json = await res.json();
        return json.status === "paid" ? "paid" : "pending";
      } catch {
        return "pending";
      }
    }
    confirm().then((result) => {
      if (!cancelled) setStatus(result);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId]);

  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">
      <div className="text-6xl">🎉</div>
      <h1 className="mt-4 text-3xl font-bold">Thank you for your order!</h1>
      <p className="mt-3 text-stone-600">
        {status === "checking"
          ? "Confirming your payment…"
          : status === "paid"
            ? "Your payment was successful and a receipt is on its way to your inbox."
            : "Your order was placed. Payment confirmation may take a moment."}
      </p>
      {orderId && (
        <p className="mt-2 text-sm text-stone-400">
          Order reference: {orderId}
        </p>
      )}
      <Link
        href="/"
        className="mt-8 inline-block rounded-lg bg-amber-500 px-6 py-3 font-semibold text-stone-900 hover:bg-amber-400"
      >
        Continue shopping
      </Link>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={<div className="py-24 text-center">Loading…</div>}>
      <SuccessInner />
    </Suspense>
  );
}
