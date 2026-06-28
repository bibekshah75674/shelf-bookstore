import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { getStripe } from "@/lib/stripe";
import { serverEnv } from "@/lib/env";
import type { Book } from "@/lib/types";

type IncomingItem = { id: string; quantity: number };

export async function POST(request: Request) {
  let body: { email?: string; name?: string; items?: IncomingItem[] };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const email = body.email?.trim();
  const name = body.name?.trim() || null;
  const items = (body.items ?? []).filter(
    (i) => i && typeof i.id === "string" && Number(i.quantity) > 0,
  );

  if (!email) {
    return NextResponse.json({ error: "Email is required" }, { status: 400 });
  }
  if (items.length === 0) {
    return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  const { data: booksData, error: booksError } = await supabase
    .from("books")
    .select("*")
    .in(
      "id",
      items.map((i) => i.id),
    );

  if (booksError) {
    return NextResponse.json({ error: booksError.message }, { status: 500 });
  }

  const books = (booksData ?? []) as Book[];
  const bookById = new Map(books.map((b) => [b.id, b]));

  // Validate availability and build authoritative line items from DB prices.
  const lineItems: {
    book: Book;
    quantity: number;
  }[] = [];
  for (const item of items) {
    const book = bookById.get(item.id);
    if (!book) {
      return NextResponse.json(
        { error: "A book in your cart is no longer available" },
        { status: 409 },
      );
    }
    const quantity = Math.floor(Number(item.quantity));
    if (book.stock < quantity) {
      return NextResponse.json(
        { error: `Only ${book.stock} left of “${book.title}”` },
        { status: 409 },
      );
    }
    lineItems.push({ book, quantity });
  }

  const currency = lineItems[0].book.currency || "usd";
  const totalCents = lineItems.reduce(
    (sum, li) => sum + li.book.price_cents * li.quantity,
    0,
  );

  // Create a pending order + items (service role bypasses RLS).
  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      buyer_email: email,
      buyer_name: name,
      status: "pending",
      total_cents: totalCents,
      currency,
    })
    .select()
    .single();

  if (orderError || !order) {
    return NextResponse.json(
      { error: orderError?.message ?? "Could not create order" },
      { status: 500 },
    );
  }

  const { error: itemsError } = await supabase.from("order_items").insert(
    lineItems.map((li) => ({
      order_id: order.id,
      book_id: li.book.id,
      title: li.book.title,
      quantity: li.quantity,
      unit_price_cents: li.book.price_cents,
    })),
  );

  if (itemsError) {
    return NextResponse.json({ error: itemsError.message }, { status: 500 });
  }

  const { appUrl } = serverEnv();
  const stripe = getStripe();
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: email,
    line_items: lineItems.map((li) => ({
      quantity: li.quantity,
      price_data: {
        currency,
        unit_amount: li.book.price_cents,
        product_data: {
          name: li.book.title,
          description: `by ${li.book.author}`,
          ...(li.book.cover_url ? { images: [li.book.cover_url] } : {}),
        },
      },
    })),
    metadata: { order_id: order.id },
    success_url: `${appUrl}/checkout/success?order_id=${order.id}`,
    cancel_url: `${appUrl}/cart`,
  });

  await supabase
    .from("orders")
    .update({ stripe_session_id: session.id })
    .eq("id", order.id);

  return NextResponse.json({ url: session.url });
}
