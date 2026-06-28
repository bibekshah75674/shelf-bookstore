import { notFound } from "next/navigation";
import { getSupabaseServerAnon } from "@/lib/supabase/server";
import type { Book } from "@/lib/types";
import { BookDetail } from "@/components/BookDetail";

export const dynamic = "force-dynamic";

export default async function BookPage(props: PageProps<"/book/[id]">) {
  const { id } = await props.params;
  const supabase = getSupabaseServerAnon();
  const { data } = await supabase
    .from("books")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!data) notFound();

  return <BookDetail initialBook={data as Book} />;
}
