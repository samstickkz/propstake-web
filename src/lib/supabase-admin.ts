import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Server-only client that skips the database's access rules. Never import it
// from a client component, and return only what the caller needs.
// SUPABASE_SECRET_KEY is set in Vercel; never prefix it with NEXT_PUBLIC_.
export function supabaseAdmin(): SupabaseClient | null {
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!key) return null;
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL ??
      "https://doqlxpzksknbbbseazzg.supabase.co",
    key,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
}
