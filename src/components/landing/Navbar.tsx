'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import type { User } from '@supabase/supabase-js';

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const waNumber = process.env.NEXT_PUBLIC_WA_CS_NUMBER ?? '6281389168818';

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', handleScroll, { passive: true });

    const supabase = createClient();
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      subscription.unsubscribe();
    };
  }, []);

  return (
    <>
      <nav className={`navbar${scrolled || isMenuOpen ? ' navbar--scrolled' : ''}`} role="navigation" aria-label="Navigasi utama">
        <Link href="/" className="navbar__brand" aria-label="Safara — Halaman Utama" onClick={() => setIsMenuOpen(false)}>
          Sa<em>fara</em>
        </Link>

        <div className="navbar__links" aria-label="Menu navigasi">
          <a href="#paket" className="navbar__link">Paket</a>
          <a href="#keunggulan" className="navbar__link">Keunggulan</a>
          <a href="#testimoni" className="navbar__link">Testimoni</a>
          <a href="#kontak" className="navbar__link">Kontak</a>
        </div>

        <div className="navbar__actions">
          <a
            href={`https://wa.me/${waNumber}?text=${encodeURIComponent('Halo Safara, saya ingin konsultasi mengenai perjalanan ibadah')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn--ghost btn--sm"
            id="navbar-wa-btn"
          >
            Konsultasi WA
          </a>
          {!loading && (
            user ? (
              <Link href="/dashboard" className="btn btn--primary btn--sm" id="navbar-dashboard-btn" onClick={() => setIsMenuOpen(false)}>
                Dashboard
              </Link>
            ) : (
              <Link href="/login" className="btn btn--primary btn--sm" id="navbar-login-btn" onClick={() => setIsMenuOpen(false)}>
                Masuk
              </Link>
            )
          )}

          {/* Toggle Button for mobile */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="navbar__toggle"
            aria-label="Toggle Menu"
            aria-expanded={isMenuOpen}
            id="navbar-toggle-btn"
          >
            {isMenuOpen ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="4" y1="12" x2="20" y2="12" />
                <line x1="4" y1="6" x2="20" y2="6" />
                <line x1="4" y1="18" x2="20" y2="18" />
              </svg>
            )}
          </button>
        </div>
      </nav>

      {/* Slide-down Mobile Menu */}
      {isMenuOpen && (
        <div className="navbar__mobile-menu">
          <a href="#paket" className="navbar__mobile-link" onClick={() => setIsMenuOpen(false)}>Paket</a>
          <a href="#keunggulan" className="navbar__mobile-link" onClick={() => setIsMenuOpen(false)}>Keunggulan</a>
          <a href="#testimoni" className="navbar__mobile-link" onClick={() => setIsMenuOpen(false)}>Testimoni</a>
          <a href="#kontak" className="navbar__mobile-link" onClick={() => setIsMenuOpen(false)}>Kontak</a>
          <a
            href={`https://wa.me/${waNumber}?text=${encodeURIComponent('Halo Safara, saya ingin konsultasi mengenai perjalanan ibadah')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn--ghost btn--sm"
            style={{ marginTop: 'var(--space-2)', display: 'flex', width: '100%', justifyContent: 'center' }}
            onClick={() => setIsMenuOpen(false)}
          >
            Konsultasi WA
          </a>
        </div>
      )}
    </>
  );
}

