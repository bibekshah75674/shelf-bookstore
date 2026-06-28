import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { publicEnv, serverEnv } from "@/lib/env";

// Anonymous server client for public reads (respects RLS public policies).
export function getSupabaseServerAnon(): SupabaseClient {
  const e = publicEnv();
  return createClient(e.supabaseUrl, e.supabaseAnonKey, {
    auth: { persistSession: false },
  });
}

// Privileged service-role client. Bypasses RLS — server-side only.
export function getSupabaseAdmin(): SupabaseClient {
  const e = serverEnv();
  return createClient(e.supabaseUrl, e.supabaseServiceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
