-- Bookstore schema, RLS policies, and realtime setup.
-- Apply with: psql "$DATABASE_URL" -f supabase/schema.sql

create extension if not exists pgcrypto;

-- =========================================================================
-- Tables
-- =========================================================================
create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  author text not null,
  description text default '',
  price_cents integer not null check (price_cents >= 0),
  currency text not null default 'usd',
  stock integer not null default 0 check (stock >= 0),
  cover_url text,
  seller_id uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  buyer_name text,
  buyer_email text not null,
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed')),
  total_cents integer not null default 0,
  currency text not null default 'usd',
  stripe_session_id text unique,
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  book_id uuid references public.books (id) on delete set null,
  title text not null,
  quantity integer not null check (quantity > 0),
  unit_price_cents integer not null,
  created_at timestamptz not null default now()
);

create index if not exists orders_created_at_idx on public.orders (created_at desc);
create index if not exists order_items_order_id_idx on public.order_items (order_id);

-- =========================================================================
-- Atomic stock decrement (used by the Stripe webhook via service role)
-- =========================================================================
create or replace function public.decrement_stock(p_book_id uuid, p_qty integer)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.books
  set stock = greatest(stock - p_qty, 0)
  where id = p_book_id;
end;
$$;

-- =========================================================================
-- Row Level Security
-- =========================================================================
alter table public.books enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Books: anyone can read; only authenticated sellers can write.
drop policy if exists "books_public_read" on public.books;
create policy "books_public_read" on public.books
  for select using (true);

drop policy if exists "books_auth_insert" on public.books;
create policy "books_auth_insert" on public.books
  for insert to authenticated with check (true);

drop policy if exists "books_auth_update" on public.books;
create policy "books_auth_update" on public.books
  for update to authenticated using (true) with check (true);

drop policy if exists "books_auth_delete" on public.books;
create policy "books_auth_delete" on public.books
  for delete to authenticated using (true);

-- Orders + items: readable only by authenticated sellers.
-- Inserts/updates happen server-side via the service role (bypasses RLS).
drop policy if exists "orders_auth_read" on public.orders;
create policy "orders_auth_read" on public.orders
  for select to authenticated using (true);

drop policy if exists "order_items_auth_read" on public.order_items;
create policy "order_items_auth_read" on public.order_items
  for select to authenticated using (true);

-- =========================================================================
-- Realtime publication
-- =========================================================================
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'books'
  ) then
    alter publication supabase_realtime add table public.books;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'orders'
  ) then
    alter publication supabase_realtime add table public.orders;
  end if;
end;
$$;
