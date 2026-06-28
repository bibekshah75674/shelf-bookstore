"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { formatMoney } from "@/lib/format";
import type { Book } from "@/lib/types";
import { AddToCartButton } from "@/components/AddToCartButton";
import { StockBadge } from "@/components/BookCard";
import { ViewersCounter } from "@/components/ViewersCounter";

export function BookDetail({ initialBook }: { initialBook: Book }) {
  const [book, setBook] = useState<Book>(initialBook);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    const channel = supabase
      .channel(`book:${book.id}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "books",
          filter: `id=eq.${book.id}`,
        },
        (payload) => setBook((prev) => ({ ...prev, ...(payload.new as Book) })),
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [book.id]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Link
        href="/"
        className="text-sm text-stone-500 hover:text-amber-700"
      >
        ← Back to shelf
      </Link>
      <div className="mt-6 grid gap-8 md:grid-cols-[320px_1fr]">
        <div className="relative overflow-hidden rounded-xl border border-stone-200 bg-stone-100">
          <div className="aspect-[3/4]">
            {book.cover_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={book.cover_url}
                alt={book.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-7xl">
                📖
              </div>
            )}
            <StockBadge stock={book.stock} />
          </div>
        </div>

        <div>
          <ViewersCounter bookId={book.id} />
          <h1 className="mt-3 text-3xl font-bold">{book.title}</h1>
          <p className="mt-1 text-lg text-stone-500">by {book.author}</p>
          <p className="mt-5 text-3xl font-bold">
            {formatMoney(book.price_cents, book.currency)}
          </p>
          <p className="mt-2 text-sm font-medium text-stone-600">
            {book.stock > 0
              ? `${book.stock} available — updates live`
              : "Currently out of stock"}
          </p>
          <p className="mt-5 whitespace-pre-line leading-relaxed text-stone-700">
            {book.description || "No description provided."}
          </p>
          <div className="mt-8 flex gap-3">
            <AddToCartButton book={book} className="px-6 py-3 text-base" />
            <Link
              href="/cart"
              className="rounded-lg border border-stone-300 px-6 py-3 text-base font-semibold hover:bg-stone-100"
            >
              View cart
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
