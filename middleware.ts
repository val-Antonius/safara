/**
 * Safara — Next.js Middleware
 * Auth protection untuk route groups:
 * - /dashboard/* → hanya jamaah (dan admin/staff)
 * - /admin/*     → hanya admin dan staff
 */

import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // PENTING: jangan tulis logic apapun antara createServerClient dan getUser
  // karena bisa menyebabkan session bug
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;

  // Tidak ada user → redirect ke login untuk protected routes
  if (!user) {
    if (pathname.startsWith('/dashboard') || pathname.startsWith('/admin')) {
      const url = request.nextUrl.clone();
      url.pathname = '/login';
      return NextResponse.redirect(url);
    }
    return supabaseResponse;
  }

  // Ada user → cek role untuk /admin
  if (pathname.startsWith('/admin')) {
    // Ambil role dari database (public.users)
    const { data: userData } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single();

    const role = userData?.role;

    if (role !== 'admin' && role !== 'staff') {
      // Jamaah yang coba akses admin → redirect ke dashboard
      const url = request.nextUrl.clone();
      url.pathname = '/dashboard';
      return NextResponse.redirect(url);
    }
  }

  // Jika user sudah login dan coba akses /login atau /signup → redirect
  if (pathname === '/login' || pathname === '/signup') {
    const { data: userData } = await supabase
      .from('users')
      .select('role')
      .eq('id', user.id)
      .single();

    const role = userData?.role;
    const url = request.nextUrl.clone();

    if (role === 'admin' || role === 'staff') {
      url.pathname = '/admin';
    } else {
      url.pathname = '/dashboard';
    }

    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    /*
     * Match semua request path KECUALI:
     * - _next/static (static files)
     * - _next/image (image optimization)
     * - favicon.ico
     * - public assets
     * - api routes
     */
    '/((?!_next/static|_next/image|favicon.ico|assets|api|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
