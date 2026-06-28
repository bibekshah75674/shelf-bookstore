"use client";

import { useEffect, useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

function randomId() {
  return Math.random().toString(36).slice(2);
}

export function ViewersCounter({ bookId }: { bookId: string }) {
  const [count, setCount] = useState(1);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    const userId = randomId();
    const channel = supabase.channel(`book-presence:${bookId}`, {
      config: { presence: { key: userId } },
    });

    channel
      .on("presence", { event: "sync" }, () => {
        const state = channel.presenceState();
        setCount(Math.max(1, Object.keys(state).length));
      })
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          await channel.track({ online_at: new Date().toISOString() });
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [bookId]);

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
      <span className="live-dot inline-block h-2 w-2 rounded-full bg-amber-500" />
      {count} {count === 1 ? "person" : "people"} viewing now
    </span>
  );
}
