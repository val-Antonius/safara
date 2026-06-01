'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useBookingIntent } from '@/hooks/useBookingIntent';

export default function LoginPage() {
  const router = useRouter();
  const { getPostAuthRedirectUrl, clearBookingIntent } = useBookingIntent();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) {
        if (authError.message.includes('Invalid login')) {
          setError('Email atau password salah. Silakan coba lagi.');
        } else {
          setError(authError.message);
        }
        return;
      }

      // Cek booking intent → redirect sesuai
      const redirectUrl = getPostAuthRedirectUrl();
      clearBookingIntent();
      router.push(redirectUrl);
    } catch {
      setError('Terjadi kesalahan. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleLogin() {
    setGoogleLoading(true);
    setError(null);

    try {
      const supabase = createClient();
      const redirectTo = `${window.location.origin}/auth/callback`;

      const { error: authError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          },
        },
      });

      if (authError) setError(authError.message);
    } catch {
      setError('Gagal login dengan Google. Silakan coba lagi.');
    } finally {
      setGoogleLoading(false);
    }
  }

  return (
    <>
      {/* Panel kiri — Form */}
      <div className="auth-panel">
        <div className="auth-form-wrapper">
          {/* Brand */}
          <div className="auth-brand">
            <div className="auth-brand__logo">Sa<em>fara</em></div>
          </div>

          <h1 className="auth-title">Selamat Datang</h1>
          <p className="auth-subtitle">
            Masuk untuk melanjutkan perjalanan ibadah Anda bersama Safara.
          </p>

          {/* Error state */}
          {error && (
            <div
              role="alert"
              style={{
                background: 'var(--color-urgent-bg)',
                border: '1px solid var(--color-urgent-border)',
                borderRadius: 'var(--radius-md)',
                padding: 'var(--space-3) var(--space-4)',
                fontSize: 'var(--text-body-sm)',
                color: 'var(--color-urgent-text)',
                marginBottom: 'var(--space-4)',
              }}
            >
              {error}
            </div>
          )}

          {/* Form */}
          <form className="auth-form" onSubmit={handleLogin} noValidate>
            <div className="form-group">
              <label className="input-label" htmlFor="login-email">
                Alamat Email
              </label>
              <input
                id="login-email"
                type="email"
                className="input"
                placeholder="email@contoh.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                autoFocus
              />
            </div>

            <div className="form-group">
              <label className="input-label" htmlFor="login-password">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                className="input"
                placeholder="Masukkan password Anda"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <a
                href="/lupa-password"
                style={{
                  fontSize: 'var(--text-caption)',
                  color: 'var(--color-forest-600)',
                  textDecoration: 'none',
                }}
              >
                Lupa password?
              </a>
            </div>

            <button
              type="submit"
              className="btn btn--dashboard-primary"
              id="login-submit-btn"
              disabled={loading}
              style={{ width: '100%', justifyContent: 'center', padding: '0.75rem' }}
              aria-busy={loading}
            >
              {loading ? 'Sedang masuk...' : 'Masuk'}
            </button>
          </form>

          {/* Divider */}
          <div className="auth-divider" style={{ margin: 'var(--space-5) 0' }}>
            atau
          </div>

          {/* Google OAuth */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            id="login-google-btn"
            disabled={googleLoading}
            className="btn btn--dashboard-outline"
            style={{ width: '100%', justifyContent: 'center', padding: '0.75rem', gap: 'var(--space-3)' }}
          >
            <GoogleIcon />
            {googleLoading ? 'Menghubungkan...' : 'Masuk dengan Google'}
          </button>

          {/* Link ke signup */}
          <p
            style={{
              textAlign: 'center',
              marginTop: 'var(--space-6)',
              fontSize: 'var(--text-body-sm)',
              color: 'var(--color-text-muted)',
            }}
          >
            Belum punya akun?{' '}
            <a
              href="/signup"
              id="login-to-signup"
              style={{ color: 'var(--color-forest-600)', fontWeight: 'var(--font-weight-medium)' }}
            >
              Daftar sekarang
            </a>
          </p>
        </div>
      </div>

      {/* Panel kanan — Visual */}
      <div className="auth-panel auth-panel--visual" aria-hidden="true">
        {/* Background pattern */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `
              radial-gradient(ellipse at 30% 30%, rgba(196, 163, 90, 0.15) 0%, transparent 50%),
              radial-gradient(ellipse at 70% 80%, rgba(64, 145, 108, 0.2) 0%, transparent 50%),
              var(--color-forest-800)
            `,
          }}
        />
        <div className="auth-visual-content">
          <h2>
            Setiap Langkah <em>Menuju</em><br />
            Tanah Suci adalah<br />
            Ibadah
          </h2>
          <p
            style={{
              marginTop: 'var(--space-5)',
              color: 'var(--color-text-inverse-muted)',
              fontSize: 'var(--text-body-md)',
              lineHeight: 'var(--line-height-relaxed)',
              maxWidth: '320px',
            }}
          >
            Kelola perjalanan ibadah Anda dengan mudah — pantau status, dokumen,
            dan pembayaran dari satu dashboard yang transparan.
          </p>

          {/* Testimoni mini */}
          <div
            style={{
              marginTop: 'var(--space-10)',
              padding: 'var(--space-5)',
              background: 'rgba(250,249,246,0.06)',
              borderRadius: 'var(--radius-xl)',
              border: '1px solid rgba(250,249,246,0.08)',
            }}
          >
            <p
              style={{
                fontFamily: 'var(--font-display)',
                fontStyle: 'italic',
                color: 'var(--color-text-inverse)',
                fontSize: 'var(--text-body-md)',
                lineHeight: 'var(--line-height-relaxed)',
                marginBottom: 'var(--space-4)',
              }}
            >
              &ldquo;Sistem Safara sangat membantu — saya bisa tracking semua proses
              dari handphone, kapan saja dan di mana saja.&rdquo;
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
              <div className="sidebar__avatar" style={{ fontSize: 'var(--text-xs)' }}>HS</div>
              <div>
                <p style={{ fontSize: 'var(--text-body-sm)', color: 'var(--color-text-inverse)', fontWeight: 'var(--font-weight-medium)' }}>
                  Hj. Siti
                </p>
                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-inverse-muted)' }}>
                  Jemaah Umroh 2024
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  );
}
