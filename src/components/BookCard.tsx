"use client";

import Link from "next/link";
import { formatMoney } from "@/lib/format";
import type { Book } from "@/lib/types";
import { AddToCartButton } from "@/components/AddToCartButton";

export function BookCard({ book }: { book: Book }) {
  return (
    <div className="group flex flex-col overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm transition hover:shadow-md">
      <Link href={`/book/${book.id}`} className="block">
        <div className="relative aspect-[3/4] overflow-hidden bg-stone-100">
          {book.cover_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={book.cover_url}
              alt={book.title}
              className="h-full w-full object-cover transition group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-5xl">
              📖
            </div>
          )}
          <StockBadge stock={book.stock} />
        </div>
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <Link href={`/book/${book.id}`}>
          <h3 className="line-clamp-1 font-semibold leading-tight hover:text-amber-700">
            {book.title}
          </h3>
        </Link>
        <p className="mt-0.5 text-sm text-stone-500">{book.author}</p>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-lg font-bold">
            {formatMoney(book.price_cents, book.currency)}
          </span>
          <AddToCartButton book={book} />
        </div>
      </div>
    </div>
  );
}

export function StockBadge({ stock }: { stock: number }) {
  if (stock <= 0) {
    return (
      <span className="absolute left-2 top-2 rounded-full bg-stone-900/80 px-2 py-1 text-xs font-semibold text-white">
        Sold out
      </span>
    );
  }
  const low = stock <= 5;
  return (
    <span
      className={`absolute left-2 top-2 flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold text-white ${
        low ? "bg-red-500" : "bg-green-600"
      }`}
    >
      <span className="live-dot inline-block h-1.5 w-1.5 rounded-full bg-white" />
      {low ? `Only ${stock} left` : `${stock} in stock`}
    </span>
  );
}
