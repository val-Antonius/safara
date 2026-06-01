'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useBookingIntent } from '@/hooks/useBookingIntent';

export default function SignupPage() {
  const router = useRouter();
  const { getPostAuthRedirectUrl, clearBookingIntent } = useBookingIntent();

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    password: '',
    confirm_password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    // Validasi client-side
    if (form.password !== form.confirm_password) {
      setError('Password dan konfirmasi password tidak cocok.');
      return;
    }
    if (form.password.length < 8) {
      setError('Password minimal 8 karakter.');
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();

      const { error: authError } = await supabase.auth.signUp({
        email: form.email,
        password: form.password,
        options: {
          data: {
            full_name: form.full_name,
            phone: form.phone,
          },
        },
      });

      if (authError) {
        if (authError.message.includes('already registered')) {
          setError('Email ini sudah terdaftar. Silakan masuk.');
        } else {
          setError(authError.message);
        }
        return;
      }

      // Signup berhasil — cek booking intent
      const redirectUrl = getPostAuthRedirectUrl();
      clearBookingIntent();
      router.push(redirectUrl);
    } catch {
      setError('Terjadi kesalahan. Silakan coba lagi.');
    } finally {
      setLoading(false);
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

          <h1 className="auth-title">Buat Akun</h1>
          <p className="auth-subtitle">
            Daftar dan mulai rencanakan perjalanan ibadah Anda bersama Safara.
          </p>

          {/* Error */}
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
          <form className="auth-form" onSubmit={handleSignup} noValidate>
            <div className="form-group">
              <label className="input-label" htmlFor="signup-name">
                Nama Lengkap <span aria-hidden="true" style={{ color: 'var(--color-urgent-text)' }}>*</span>
              </label>
              <input
                id="signup-name"
                name="full_name"
                type="text"
                className="input"
                placeholder="Nama sesuai paspor/KTP"
                value={form.full_name}
                onChange={handleChange}
                required
                autoComplete="name"
                autoFocus
              />
            </div>

            <div className="form-group">
              <label className="input-label" htmlFor="signup-email">
                Alamat Email <span aria-hidden="true" style={{ color: 'var(--color-urgent-text)' }}>*</span>
              </label>
              <input
                id="signup-email"
                name="email"
                type="email"
                className="input"
                placeholder="email@contoh.com"
                value={form.email}
                onChange={handleChange}
                required
                autoComplete="email"
              />
            </div>

            <div className="form-group">
              <label className="input-label" htmlFor="signup-phone">
                Nomor WhatsApp
              </label>
              <input
                id="signup-phone"
                name="phone"
                type="tel"
                className="input"
                placeholder="08xxxxxxxxxx"
                value={form.phone}
                onChange={handleChange}
                autoComplete="tel"
              />
              <span className="input-error-message" style={{ color: 'var(--color-text-muted)' }}>
                Untuk konfirmasi dan informasi perjalanan
              </span>
            </div>

            <div className="form-group">
              <label className="input-label" htmlFor="signup-password">
                Password <span aria-hidden="true" style={{ color: 'var(--color-urgent-text)' }}>*</span>
              </label>
              <input
                id="signup-password"
                name="password"
                type="password"
                className="input"
                placeholder="Minimal 8 karakter"
                value={form.password}
                onChange={handleChange}
                required
                autoComplete="new-password"
                minLength={8}
              />
            </div>

            <div className="form-group">
              <label className="input-label" htmlFor="signup-confirm">
                Konfirmasi Password <span aria-hidden="true" style={{ color: 'var(--color-urgent-text)' }}>*</span>
              </label>
              <input
                id="signup-confirm"
                name="confirm_password"
                type="password"
                className="input"
                placeholder="Ulangi password"
                value={form.confirm_password}
                onChange={handleChange}
                required
                autoComplete="new-password"
              />
            </div>

            {/* Terms */}
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', lineHeight: 'var(--line-height-relaxed)' }}>
              Dengan mendaftar, Anda menyetujui{' '}
              <a href="/syarat" style={{ color: 'var(--color-forest-600)' }}>Syarat & Ketentuan</a>
              {' '}dan{' '}
              <a href="/privasi" style={{ color: 'var(--color-forest-600)' }}>Kebijakan Privasi</a>
              {' '}Safara.
            </p>

            <button
              type="submit"
              className="btn btn--dashboard-primary"
              id="signup-submit-btn"
              disabled={loading}
              style={{ width: '100%', justifyContent: 'center', padding: '0.75rem' }}
              aria-busy={loading}
            >
              {loading ? 'Membuat akun...' : 'Daftar Sekarang'}
            </button>
          </form>

          {/* Link ke login */}
          <p
            style={{
              textAlign: 'center',
              marginTop: 'var(--space-6)',
              fontSize: 'var(--text-body-sm)',
              color: 'var(--color-text-muted)',
            }}
          >
            Sudah punya akun?{' '}
            <a
              href="/login"
              id="signup-to-login"
              style={{ color: 'var(--color-forest-600)', fontWeight: 'var(--font-weight-medium)' }}
            >
              Masuk di sini
            </a>
          </p>
        </div>
      </div>

      {/* Panel kanan — Visual */}
      <div className="auth-panel auth-panel--visual" aria-hidden="true">
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `
              radial-gradient(ellipse at 70% 20%, rgba(196, 163, 90, 0.15) 0%, transparent 50%),
              radial-gradient(ellipse at 30% 80%, rgba(64, 145, 108, 0.2) 0%, transparent 50%),
              var(--color-forest-800)
            `,
          }}
        />
        <div className="auth-visual-content">
          <h2>
            Mulai Perjalanan<br />
            <em>Ibadah</em> yang<br />
            Bermartabat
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
            Daftar gratis, pilih paket yang sesuai, dan biarkan Safara mengurus
            semua detail perjalanan ibadah Anda.
          </p>

          {/* Steps */}
          <div style={{ marginTop: 'var(--space-8)', display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
            {[
              { num: '01', text: 'Daftar & pilih paket umroh atau haji khusus' },
              { num: '02', text: 'Lengkapi dokumen secara digital dari rumah' },
              { num: '03', text: 'Pantau proses dan berangkat dengan tenang' },
            ].map((step) => (
              <div key={step.num} style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-4)' }}>
                <span
                  style={{
                    fontSize: 'var(--text-label)',
                    fontWeight: 'var(--font-weight-bold)',
                    color: 'var(--color-gold-400)',
                    letterSpacing: 'var(--tracking-wide)',
                    flexShrink: 0,
                    marginTop: '2px',
                  }}
                >
                  {step.num}
                </span>
                <p style={{ fontSize: 'var(--text-body-sm)', color: 'var(--color-text-inverse-muted)', lineHeight: 'var(--line-height-relaxed)' }}>
                  {step.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
