"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "@/lib/cart";
import { formatMoney } from "@/lib/format";

export default function CartPage() {
  const { items, totalCents, setQuantity, removeItem } = useCart();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function checkout() {
    setError(null);
    if (!email.trim()) {
      setError("Please enter your email so we can send your receipt.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          name: name.trim(),
          items: items.map((i) => ({ id: i.id, quantity: i.quantity })),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Checkout failed");
      window.location.href = json.url;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
      setLoading(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <p className="text-2xl font-semibold">Your cart is empty</p>
        <p className="mt-2 text-stone-500">Find your next great read.</p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-lg bg-amber-500 px-6 py-3 font-semibold text-stone-900 hover:bg-amber-400"
        >
          Browse books
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-2xl font-bold">Your cart</h1>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_360px]">
        <ul className="divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
          {items.map((item) => (
            <li key={item.id} className="flex gap-4 p-4">
              <div className="h-24 w-16 flex-shrink-0 overflow-hidden rounded bg-stone-100">
                {item.cover_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.cover_url}
                    alt={item.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-2xl">
                    📖
                  </div>
                )}
              </div>
              <div className="flex flex-1 flex-col">
                <span className="font-semibold">{item.title}</span>
                <span className="text-sm text-stone-500">{item.author}</span>
                <span className="mt-1 text-sm font-medium">
                  {formatMoney(item.price_cents, item.currency)}
                </span>
                <div className="mt-auto flex items-center gap-3">
                  <select
                    value={item.quantity}
                    onChange={(e) =>
                      setQuantity(item.id, Number(e.target.value))
                    }
                    className="rounded border border-stone-300 px-2 py-1 text-sm"
                  >
                    {Array.from(
                      { length: Math.max(1, item.stock) },
                      (_, i) => i + 1,
                    ).map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => removeItem(item.id)}
                    className="text-sm text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              </div>
              <div className="font-semibold">
                {formatMoney(item.price_cents * item.quantity, item.currency)}
              </div>
            </li>
          ))}
        </ul>

        <div className="h-fit rounded-xl border border-stone-200 bg-white p-5">
          <h2 className="text-lg font-semibold">Checkout</h2>
          <div className="mt-4 flex items-center justify-between text-sm">
            <span className="text-stone-500">Subtotal</span>
            <span className="font-semibold">{formatMoney(totalCents)}</span>
          </div>
          <div className="mt-4 space-y-3">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full name (optional)"
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-amber-500"
            />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-amber-500"
            />
          </div>
          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
          <button
            onClick={checkout}
            disabled={loading}
            className="mt-4 w-full rounded-lg bg-stone-900 px-4 py-3 font-semibold text-white hover:bg-stone-700 disabled:opacity-60"
          >
            {loading ? "Redirecting…" : "Pay with Stripe"}
          </button>
          <p className="mt-3 text-center text-xs text-stone-400">
            Secured by Stripe. You&apos;ll be redirected to complete payment.
          </p>
        </div>
      </div>
    </div>
  );
}
