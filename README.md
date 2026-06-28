# 📚 Shelf — a real-time online bookstore

Sell your books online with **live inventory**, **instant order notifications**, and **secure Stripe checkout**. Built with Next.js 16 (App Router), Supabase (Postgres + Auth + Realtime), and Stripe.

## Features

- **Storefront** — browse a catalog, search by title/author, view book detail pages.
- **Real-time inventory** — stock counts update live across every open tab via Supabase Realtime. When a book sells or you change stock in the dashboard, shoppers see it immediately.
- **Live "viewers" counter** — each book page shows how many people are viewing it right now (Supabase Presence).
- **Cart & checkout** — client-side cart with a Stripe Checkout payment flow.
- **Seller dashboard** — sign in to add/edit/delete books and watch a **live order feed** with toast notifications the instant a customer pays.
- **Stripe webhooks** — orders are fulfilled and stock decremented atomically on payment.

## Tech stack

| Concern        | Choice                                   |
| -------------- | ---------------------------------------- |
| Framework      | Next.js 16 (App Router, Turbopack)       |
| Styling        | Tailwind CSS v4                          |
| Database/Auth  | Supabase (Postgres, Auth, Realtime)      |
| Payments       | Stripe Checkout + webhooks               |

## Getting started

### 1. Install

```bash
npm install
```

### 2. Configure environment

Copy `.env.example` to `.env.local` and fill in your Supabase and Stripe keys:

```bash
cp .env.example .env.local
```

### 3. Apply the database schema

```bash
psql "$DATABASE_URL" -f supabase/schema.sql
psql "$DATABASE_URL" -f supabase/seed.sql   # optional sample catalog
```

This creates the `books`, `orders`, and `order_items` tables, RLS policies, an
atomic `decrement_stock` function, and adds the tables to the `supabase_realtime`
publication.

### 4. Create a seller account

```bash
SELLER_EMAIL=you@example.com SELLER_PASSWORD=your-password node scripts/create-seller.mjs
```

### 5. Run

```bash
npm run dev
```

Open http://localhost:3000 for the storefront and http://localhost:3000/admin for
the seller dashboard.

### 6. Stripe webhooks (local)

To fulfill orders automatically, forward Stripe events to the app:

```bash
stripe listen --forward-to localhost:3000/api/webhook
```

Copy the printed `whsec_…` secret into `STRIPE_WEBHOOK_SECRET`. (The success page
also confirms payment directly with Stripe as a fallback, so checkout works even
without the webhook running.)

## Going live

Use Stripe **test** keys (`sk_test_…` / `pk_test_…`) while developing. When ready
for real payments, swap in your **live** keys (`sk_live_…` / `pk_live_…`) and set
up a production webhook endpoint in the Stripe Dashboard pointing at
`https://your-domain/api/webhook`.

## Project layout

```
src/
  app/
    page.tsx                 # storefront (catalog)
    book/[id]/page.tsx       # book detail
    cart/page.tsx            # cart + checkout
    checkout/success/        # post-payment confirmation
    admin/                   # seller dashboard (auth-gated)
    api/
      checkout/route.ts      # creates Stripe Checkout session + pending order
      webhook/route.ts       # Stripe webhook -> fulfill order, decrement stock
      orders/confirm/route.ts# fallback payment confirmation
  components/                # UI + realtime client components
  lib/                       # supabase clients, stripe, cart context, helpers
supabase/
  schema.sql                 # tables, RLS, realtime, decrement_stock()
  seed.sql                   # sample books
```
