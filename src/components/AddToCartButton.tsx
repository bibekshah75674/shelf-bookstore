"use client";

import { useState } from "react";
import { useCart } from "@/lib/cart";
import type { Book } from "@/lib/types";

export function AddToCartButton({
  book,
  className = "",
}: {
  book: Book;
  className?: string;
}) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  if (book.stock <= 0) {
    return (
      <button
        disabled
        className={`cursor-not-allowed rounded-lg bg-stone-200 px-4 py-2 text-sm font-semibold text-stone-400 ${className}`}
      >
        Out of stock
      </button>
    );
  }

  return (
    <button
      onClick={() => {
        addItem(book);
        setAdded(true);
        setTimeout(() => setAdded(false), 1200);
      }}
      className={`rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-stone-900 transition hover:bg-amber-400 ${className}`}
    >
      {added ? "Added ✓" : "Add to cart"}
    </button>
  );
}
