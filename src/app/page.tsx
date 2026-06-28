import { getSupabaseServerAnon } from "@/lib/supabase/server";
import type { Book } from "@/lib/types";
import { Catalog } from "@/components/Catalog";

export const dynamic = "force-dynamic";

export default async function Home() {
  const supabase = getSupabaseServerAnon();
  const { data, error } = await supabase
    .from("books")
    .select("*")
    .order("created_at", { ascending: false });

  const books = (data ?? []) as Book[];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <section className="mb-10 rounded-2xl bg-gradient-to-br from-stone-900 to-stone-700 px-8 py-12 text-white">
        <h1 className="max-w-xl text-3xl font-bold sm:text-4xl">
          Stories worth turning the page for.
        </h1>
        <p className="mt-3 max-w-lg text-stone-300">
          Browse a curated shelf with live stock updates and a fast, secure
          checkout. New arrivals appear here in real time.
        </p>
      </section>

      {error && (
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Couldn&apos;t load the catalog: {error.message}
        </div>
      )}

      <Catalog initialBooks={books} />
    </div>
  );
}
