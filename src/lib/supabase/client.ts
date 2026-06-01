/**
 * Safara — Supabase Browser Client
 * Digunakan di Client Components ('use client')
 *
 * ATURAN: Hanya menggunakan ANON key (public).
 * Service role key TIDAK PERNAH ada di sini.
 */

import { createBrowserClient } from '@supabase/ssr';

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
