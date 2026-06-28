"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { formatMoney } from "@/lib/format";
import type { OrderWithItems } from "@/lib/types";

type Toast = { id: string; message: string };

export function OrdersFeed() {
  const [orders, setOrders] = useState<OrderWithItems[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [live, setLive] = useState(false);
  const knownPaid = useRef<Set<string>>(new Set());

  const fetchOrders = useCallback(async (): Promise<OrderWithItems[]> => {
    const supabase = getSupabaseBrowserClient();
    const { data } = await supabase
      .from("orders")
      .select("*, order_items(*)")
      .order("created_at", { ascending: false })
      .limit(50);
    const rows = (data ?? []) as OrderWithItems[];
    for (const o of rows) if (o.status === "paid") knownPaid.current.add(o.id);
    return rows;
  }, []);

  const pushToast = useCallback((message: string) => {
    const id = Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev, { id, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  }, []);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    fetchOrders().then(setOrders);
    const channel = supabase
      .channel("admin:orders")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "orders" },
        (payload) => {
          const row = payload.new as { id?: string; status?: string };
          if (
            row?.status === "paid" &&
            row.id &&
            !knownPaid.current.has(row.id)
          ) {
            knownPaid.current.add(row.id);
            pushToast("💰 New paid order received!");
          }
          fetchOrders().then(setOrders);
        },
      )
      .subscribe((status) => setLive(status === "SUBSCRIBED"));
    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchOrders, pushToast]);

  return (
    <div>
      <div className="pointer-events-none fixed right-4 top-20 z-50 flex flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="animate-slide-in pointer-events-auto rounded-lg bg-green-600 px-4 py-3 text-sm font-semibold text-white shadow-lg"
          >
            {t.message}
          </div>
        ))}
      </div>

      <div className="mb-4 flex items-center gap-2 text-xs font-medium text-stone-500">
        <span
          className={`inline-block h-2 w-2 rounded-full ${
            live ? "live-dot bg-green-500" : "bg-stone-300"
          }`}
        />
        {live ? "Listening for new orders" : "Connecting…"}
      </div>

      {orders.length === 0 ? (
        <p className="rounded-xl border border-stone-200 bg-white p-8 text-center text-sm text-stone-500">
          No orders yet. They&apos;ll appear here the moment a customer checks
          out.
        </p>
      ) : (
        <ul className="space-y-3">
          {orders.map((order) => (
            <li
              key={order.id}
              className="rounded-xl border border-stone-200 bg-white p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-semibold">
                    {order.buyer_name || order.buyer_email}
                  </p>
                  <p className="text-xs text-stone-500">{order.buyer_email}</p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusPill status={order.status} />
                  <span className="font-bold">
                    {formatMoney(order.total_cents, order.currency)}
                  </span>
                </div>
              </div>
              <ul className="mt-3 space-y-1 text-sm text-stone-600">
                {order.order_items?.map((it) => (
                  <li key={it.id} className="flex justify-between">
                    <span>
                      {it.quantity} × {it.title}
                    </span>
                    <span>
                      {formatMoney(
                        it.unit_price_cents * it.quantity,
                        order.currency,
                      )}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-xs text-stone-400">
                {new Date(order.created_at).toLocaleString()}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  const styles: Record<string, string> = {
    paid: "bg-green-100 text-green-700",
    pending: "bg-amber-100 text-amber-700",
    failed: "bg-red-100 text-red-700",
  };
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
        styles[status] ?? "bg-stone-100 text-stone-600"
      }`}
    >
      {status}
    </span>
  );
}
