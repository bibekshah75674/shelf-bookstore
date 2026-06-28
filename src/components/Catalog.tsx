"use client";

import { useEffect, useMemo, useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { Book } from "@/lib/types";
import { BookCard } from "@/components/BookCard";

export function Catalog({ initialBooks }: { initialBooks: Book[] }) {
  const [books, setBooks] = useState<Book[]>(initialBooks);
  const [query, setQuery] = useState("");
  const [live, setLive] = useState(false);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    const channel = supabase
      .channel("public:books")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "books" },
        (payload) => {
          setBooks((prev) => {
            if (payload.eventType === "INSERT") {
              const row = payload.new as Book;
              if (prev.some((b) => b.id === row.id)) return prev;
              return [row, ...prev];
            }
            if (payload.eventType === "UPDATE") {
              const row = payload.new as Book;
              return prev.map((b) => (b.id === row.id ? { ...b, ...row } : b));
            }
            if (payload.eventType === "DELETE") {
              const row = payload.old as Partial<Book>;
              return prev.filter((b) => b.id !== row.id);
            }
            return prev;
          });
        },
      )
      .subscribe((status) => setLive(status === "SUBSCRIBED"));

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return books;
    return books.filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q),
    );
  }, [books, query]);

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by title or author…"
          className="w-full rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-200 sm:max-w-sm"
        />
        <span className="flex items-center gap-1.5 text-xs font-medium text-stone-500">
          <span
            className={`inline-block h-2 w-2 rounded-full ${
              live ? "live-dot bg-green-500" : "bg-stone-300"
            }`}
          />
          {live ? "Live inventory" : "Connecting…"}
        </span>
      </div>

      {filtered.length === 0 ? (
        <p className="py-20 text-center text-stone-500">
          No books found{query ? ` for “${query}”` : ""}.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      )}
    </div>
  );
}
