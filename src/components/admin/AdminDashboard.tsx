"use client";

import { useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { BookManager } from "@/components/admin/BookManager";
import { OrdersFeed } from "@/components/admin/OrdersFeed";

export function AdminDashboard({ session }: { session: Session }) {
  const [tab, setTab] = useState<"books" | "orders">("books");

  async function signOut() {
    await getSupabaseBrowserClient().auth.signOut();
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Seller dashboard</h1>
          <p className="text-sm text-stone-500">{session.user.email}</p>
        </div>
        <button
          onClick={signOut}
          className="rounded-lg border border-stone-300 px-4 py-2 text-sm font-medium hover:bg-stone-100"
        >
          Sign out
        </button>
      </div>

      <div className="mt-6 flex gap-2 border-b border-stone-200">
        <TabButton
          active={tab === "books"}
          onClick={() => setTab("books")}
          label="My books"
        />
        <TabButton
          active={tab === "orders"}
          onClick={() => setTab("orders")}
          label="Live orders"
        />
      </div>

      <div className="mt-6">
        {tab === "books" ? (
          <BookManager sellerId={session.user.id} />
        ) : (
          <OrdersFeed />
        )}
      </div>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`-mb-px border-b-2 px-4 py-2 text-sm font-semibold transition ${
        active
          ? "border-amber-500 text-stone-900"
          : "border-transparent text-stone-400 hover:text-stone-600"
      }`}
    >
      {label}
    </button>
  );
}
