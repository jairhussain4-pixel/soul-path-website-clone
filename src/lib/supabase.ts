import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { appConfigurado, SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "@/config/app";

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  if (typeof window === "undefined" || !appConfigurado()) {
    return null;
  }
  if (!client) {
    client = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    });
  }
  return client;
}
