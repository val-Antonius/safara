'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function NotFound() {
  const pathname = usePathname();
  const isAdminPath = pathname?.startsWith('/admin');
  const isDashboardPath = pathname?.startsWith('/dashboard');

  let backUrl = '/';
  let backLabel = 'Kembali ke Beranda Utama';

  if (isAdminPath) {
    backUrl = '/admin';
    backLabel = 'Kembali ke Beranda Admin';
  } else if (isDashboardPath) {
    backUrl = '/dashboard';
    backLabel = 'Kembali ke Dashboard';
  }

  return (
    <>
      <title>Halaman Tidak Ditemukan | Safara</title>
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'var(--color-forest-900)',
          color: 'var(--color-text-inverse)',
          padding: 'var(--space-6)',
          textAlign: 'center',
        }}
      >
        {/* Decorative Ornament */}
        <span
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'var(--text-display-xl)',
            color: 'var(--color-gold-500)',
            opacity: 0.3,
            lineHeight: 1,
            marginBottom: 'var(--space-4)',
          }}
          aria-hidden="true"
        >
          ✦ ✦ ✦
        </span>

        {/* Main Headline */}
        <h1
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(2.5rem, 6vw, 3.5rem)',
            fontWeight: 'var(--font-weight-regular)',
            lineHeight: 'var(--line-height-tight)',
            marginBottom: 'var(--space-4)',
            maxWidth: '600px',
          }}
        >
          Halaman Belum <em style={{ color: 'var(--color-gold-400)', fontStyle: 'italic' }}>Tersedia</em>
        </h1>

        {/* Subtext */}
        <p
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: 'var(--text-body-md)',
            color: 'var(--color-text-inverse-muted)',
            maxWidth: '480px',
            lineHeight: 'var(--line-height-normal)',
            marginBottom: 'var(--space-8)',
          }}
        >
          Maaf, menu atau halaman yang Anda tuju sedang dalam pengembangan atau tidak dapat ditemukan. Silakan kembali menggunakan tombol di bawah ini.
        </p>

        {/* Action Button */}
        <div
          style={{
            display: 'flex',
            gap: 'var(--space-4)',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            flexWrap: 'wrap',
          }}
        >
          <Link href={backUrl} className="btn btn--primary" id="not-found-back-btn">
            {backLabel}
          </Link>
          {(isAdminPath || isDashboardPath) && (
            <Link href="/" className="btn btn--ghost" id="not-found-go-home">
              Ke Website Utama
            </Link>
          )}
        </div>
      </div>
    </>
  );
}
