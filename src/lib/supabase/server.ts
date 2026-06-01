/**
 * Safara — Supabase Server Client
 * Digunakan di Server Components, API Routes, dan middleware
 *
 * ATURAN: Boleh menggunakan service_role key HANYA di sini
 * (untuk API Routes yang butuh bypass RLS).
 */

import { createServerClient } from '@supabase/ssr';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';

/**
 * Public client — untuk query data publik tanpa auth.
 * Aman digunakan di Server Components tanpa cookies context.
 * Contoh: packages, document_checklist (RLS: USING TRUE / is_active = true)
 */
export function createPublicClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );
}

/** Untuk Server Components — menggunakan anon key, respects RLS */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // setAll dipanggil dari Server Component — bisa diabaikan
          }
        },
      },
    }
  );
}

/**
 * Untuk Server Components yang butuh bypass RLS.
 * PENTING: Hanya gunakan di server-side!
 */
export async function createServiceClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Server Component — abaikan
          }
        },
      },
    }
  );
}

/**
 * Synchronous service client — khusus untuk API Routes.
 * API Routes tidak punya cookies() context, gunakan ini.
 * Menggunakan service role key untuk bypass RLS.
 */
export function createServiceClientSync() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );
}
