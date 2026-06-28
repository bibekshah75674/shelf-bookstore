export type Book = {
  id: string;
  title: string;
  author: string;
  description: string | null;
  price_cents: number;
  currency: string;
  stock: number;
  cover_url: string | null;
  seller_id: string | null;
  created_at: string;
};

export type OrderStatus = "pending" | "paid" | "failed";

export type Order = {
  id: string;
  buyer_name: string | null;
  buyer_email: string;
  status: OrderStatus;
  total_cents: number;
  currency: string;
  stripe_session_id: string | null;
  created_at: string;
};

export type OrderItem = {
  id: string;
  order_id: string;
  book_id: string | null;
  title: string;
  quantity: number;
  unit_price_cents: number;
  created_at: string;
};

export type OrderWithItems = Order & { order_items: OrderItem[] };

export type CartItem = {
  id: string;
  title: string;
  author: string;
  price_cents: number;
  currency: string;
  cover_url: string | null;
  stock: number;
  quantity: number;
};
