-- Sample catalog. Apply with: psql "$DATABASE_URL" -f supabase/seed.sql
insert into public.books (title, author, description, price_cents, stock, cover_url)
values
  ('The Midnight Library', 'Matt Haig', 'Between life and death there is a library, and within it, infinite possibilities.', 1499, 12, 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&q=80'),
  ('Atomic Habits', 'James Clear', 'An easy and proven way to build good habits and break bad ones.', 1899, 25, 'https://images.unsplash.com/photo-1589998059171-988d887df646?w=600&q=80'),
  ('Project Hail Mary', 'Andy Weir', 'A lone astronaut must save the earth from disaster in this cinematic thriller.', 1699, 8, 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=600&q=80'),
  ('Dune', 'Frank Herbert', 'A stunning blend of adventure and mysticism, environmentalism and politics.', 1299, 18, 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=600&q=80'),
  ('Educated', 'Tara Westover', 'A memoir about a young girl who leaves her survivalist family for a PhD at Cambridge.', 1599, 0, 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&q=80'),
  ('The Pragmatic Programmer', 'Hunt & Thomas', 'Your journey to mastery, 20th anniversary edition.', 2999, 6, 'https://images.unsplash.com/photo-1517842645767-c639042777db?w=600&q=80')
on conflict do nothing;
