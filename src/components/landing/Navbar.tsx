'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import type { User } from '@supabase/supabase-js';

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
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
    <nav className={`navbar${scrolled ? ' navbar--scrolled' : ''}`} role="navigation" aria-label="Navigasi utama">
      <Link href="/" className="navbar__brand" aria-label="Safara — Halaman Utama">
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
            <Link href="/dashboard" className="btn btn--primary btn--sm" id="navbar-dashboard-btn">
              Dashboard
            </Link>
          ) : (
            <Link href="/login" className="btn btn--primary btn--sm" id="navbar-login-btn">
              Masuk
            </Link>
          )
        )}
      </div>
    </nav>
  );
}

