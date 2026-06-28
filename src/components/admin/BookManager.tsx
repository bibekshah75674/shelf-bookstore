"use client";

import { useCallback, useEffect, useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { formatMoney, parseDollarsToCents } from "@/lib/format";
import type { Book } from "@/lib/types";

type FormState = {
  title: string;
  author: string;
  description: string;
  priceDollars: string;
  stock: string;
  cover_url: string;
};

const EMPTY: FormState = {
  title: "",
  author: "",
  description: "",
  priceDollars: "",
  stock: "",
  cover_url: "",
};

export function BookManager({ sellerId }: { sellerId: string }) {
  const [books, setBooks] = useState<Book[]>([]);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchBooks = useCallback(async (): Promise<Book[]> => {
    const supabase = getSupabaseBrowserClient();
    const { data } = await supabase
      .from("books")
      .select("*")
      .order("created_at", { ascending: false });
    return (data ?? []) as Book[];
  }, []);

  const load = useCallback(async () => {
    const data = await fetchBooks();
    setBooks(data);
  }, [fetchBooks]);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    fetchBooks().then(setBooks);
    const channel = supabase
      .channel("admin:books")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "books" },
        () => {
          fetchBooks().then(setBooks);
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchBooks]);

  function resetForm() {
    setForm(EMPTY);
    setEditingId(null);
    setError(null);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!form.title.trim() || !form.author.trim()) {
      setError("Title and author are required.");
      return;
    }
    setSaving(true);
    const supabase = getSupabaseBrowserClient();
    const payload = {
      title: form.title.trim(),
      author: form.author.trim(),
      description: form.description.trim(),
      price_cents: parseDollarsToCents(form.priceDollars),
      stock: Math.max(0, Math.floor(Number(form.stock) || 0)),
      cover_url: form.cover_url.trim() || null,
      seller_id: sellerId,
    };
    const { error } = editingId
      ? await supabase.from("books").update(payload).eq("id", editingId)
      : await supabase.from("books").insert(payload);
    setSaving(false);
    if (error) {
      setError(error.message);
      return;
    }
    resetForm();
    load();
  }

  function edit(book: Book) {
    setEditingId(book.id);
    setForm({
      title: book.title,
      author: book.author,
      description: book.description ?? "",
      priceDollars: (book.price_cents / 100).toFixed(2),
      stock: String(book.stock),
      cover_url: book.cover_url ?? "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function remove(id: string) {
    if (!confirm("Delete this book?")) return;
    const supabase = getSupabaseBrowserClient();
    const { error } = await supabase.from("books").delete().eq("id", id);
    if (error) setError(error.message);
    else load();
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[360px_1fr]">
      <form
        onSubmit={submit}
        className="h-fit rounded-xl border border-stone-200 bg-white p-5"
      >
        <h2 className="text-lg font-semibold">
          {editingId ? "Edit book" : "Add a book"}
        </h2>
        <div className="mt-4 space-y-3">
          <Field
            label="Title"
            value={form.title}
            onChange={(v) => setForm({ ...form, title: v })}
          />
          <Field
            label="Author"
            value={form.author}
            onChange={(v) => setForm({ ...form, author: v })}
          />
          <div>
            <label className="text-xs font-medium text-stone-500">
              Description
            </label>
            <textarea
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              rows={3}
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-amber-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field
              label="Price (USD)"
              type="number"
              value={form.priceDollars}
              onChange={(v) => setForm({ ...form, priceDollars: v })}
            />
            <Field
              label="Stock"
              type="number"
              value={form.stock}
              onChange={(v) => setForm({ ...form, stock: v })}
            />
          </div>
          <Field
            label="Cover image URL"
            value={form.cover_url}
            onChange={(v) => setForm({ ...form, cover_url: v })}
          />
        </div>
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        <div className="mt-4 flex gap-2">
          <button
            type="submit"
            disabled={saving}
            className="flex-1 rounded-lg bg-amber-500 px-4 py-2.5 font-semibold text-stone-900 hover:bg-amber-400 disabled:opacity-60"
          >
            {saving ? "Saving…" : editingId ? "Save changes" : "Add book"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg border border-stone-300 px-4 py-2.5 text-sm font-medium hover:bg-stone-100"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div>
        <h2 className="mb-3 text-lg font-semibold">
          Catalog ({books.length})
        </h2>
        <ul className="divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
          {books.length === 0 && (
            <li className="p-6 text-center text-sm text-stone-500">
              No books yet. Add your first one.
            </li>
          )}
          {books.map((book) => (
            <li key={book.id} className="flex items-center gap-4 p-4">
              <div className="h-16 w-12 flex-shrink-0 overflow-hidden rounded bg-stone-100">
                {book.cover_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={book.cover_url}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    📖
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{book.title}</p>
                <p className="truncate text-sm text-stone-500">
                  {book.author}
                </p>
                <p className="text-sm">
                  {formatMoney(book.price_cents, book.currency)} ·{" "}
                  <span
                    className={
                      book.stock <= 5 ? "text-red-600" : "text-green-700"
                    }
                  >
                    {book.stock} in stock
                  </span>
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <button
                  onClick={() => edit(book)}
                  className="rounded border border-stone-300 px-3 py-1 text-sm hover:bg-stone-100"
                >
                  Edit
                </button>
                <button
                  onClick={() => remove(book.id)}
                  className="rounded border border-red-200 px-3 py-1 text-sm text-red-600 hover:bg-red-50"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
}) {
  return (
    <div>
      <label className="text-xs font-medium text-stone-500">{label}</label>
      <input
        type={type}
        step={type === "number" ? "0.01" : undefined}
        min={type === "number" ? "0" : undefined}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-amber-500"
      />
    </div>
  );
}
