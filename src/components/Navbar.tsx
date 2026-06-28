"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart";

export function Navbar() {
  const { count } = useCart();
  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-[var(--background)]/90 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2 text-xl font-bold">
          <span className="text-2xl">📚</span>
          <span>Shelf</span>
        </Link>
        <div className="flex items-center gap-4 text-sm font-medium">
          <Link href="/" className="hover:text-amber-700">
            Browse
          </Link>
          <Link href="/admin" className="hover:text-amber-700">
            Seller
          </Link>
          <Link
            href="/cart"
            className="relative rounded-full bg-stone-900 px-4 py-2 text-white hover:bg-stone-700"
          >
            Cart
            {count > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-500 px-1 text-xs font-bold text-stone-900">
                {count}
              </span>
            )}
          </Link>
        </div>
      </nav>
    </header>
  );
}
