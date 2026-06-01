'use client';

import { useEffect, useRef } from 'react';
import { generateWAUrl } from '@/lib/utils';

export function Hero() {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const eyebrowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Animasi CSS-based entrance (tidak pakai GSAP di server)
    // GSAP hanya di-init saat di browser
    const initGSAP = async () => {
      try {
        const { gsap } = await import('gsap');

        const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });

        if (eyebrowRef.current) {
          tl.fromTo(
            eyebrowRef.current,
            { opacity: 0, y: 16 },
            { opacity: 1, y: 0, duration: 0.6 }
          );
        }

        if (titleRef.current) {
          // Split by words
          const words = titleRef.current.querySelectorAll('.hero__word');
          if (words.length > 0) {
            tl.fromTo(
              words,
              { opacity: 0, y: 24, filter: 'blur(4px)' },
              { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.6, stagger: 0.06 },
              '-=0.3'
            );
          } else {
            tl.fromTo(
              titleRef.current,
              { opacity: 0, y: 24 },
              { opacity: 1, y: 0, duration: 0.8 },
              '-=0.3'
            );
          }
        }

        if (subtitleRef.current) {
          tl.fromTo(
            subtitleRef.current,
            { opacity: 0, y: 16 },
            { opacity: 1, y: 0, duration: 0.6 },
            '-=0.3'
          );
        }

        if (ctaRef.current) {
          const btns = ctaRef.current.querySelectorAll('.btn');
          tl.fromTo(
            btns,
            { opacity: 0, y: 12 },
            { opacity: 1, y: 0, duration: 0.5, stagger: 0.1 },
            '-=0.2'
          );
        }
      } catch {
        // GSAP tidak tersedia — elemen sudah visible via CSS
      }
    };

    initGSAP();
  }, []);

  const waUrl = generateWAUrl();

  return (
    <section className="hero" aria-label="Hero Section">
      {/* Background */}
      <div className="hero__bg" aria-hidden="true">
        {/* Gradient fallback jika tidak ada video/gambar */}
        <div
          style={{
            width: '100%',
            height: '100%',
            background: `
              radial-gradient(ellipse at 20% 50%, rgba(64, 145, 108, 0.3) 0%, transparent 60%),
              radial-gradient(ellipse at 80% 20%, rgba(196, 163, 90, 0.15) 0%, transparent 50%),
              var(--color-forest-900)
            `,
          }}
        />
      </div>

      {/* Overlay */}
      <div className="hero__overlay" aria-hidden="true" />

      {/* Content */}
      <div className="hero__content">
        {/* Eyebrow */}
        <div className="hero__eyebrow" ref={eyebrowRef} aria-hidden="true">
          <span className="hero__eyebrow-line" />
          <span className="hero__eyebrow-text">Perjalanan Ibadah Terpercaya</span>
          <span className="hero__eyebrow-line" />
        </div>

        {/* Headline */}
        <h1 className="hero__title" ref={titleRef}>
          <span className="hero__word">Raih</span>{' '}
          <em className="hero__word">Kerinduan</em>{' '}
          <span className="hero__word">Menuju</span>{' '}
          <span className="hero__word">Tanah</span>{' '}
          <span className="hero__word">Suci</span>
        </h1>

        {/* Sub-headline */}
        <p className="hero__subtitle" ref={subtitleRef}>
          Safara hadir menemani setiap langkah perjalanan ibadah Umroh dan Haji Khusus
          Anda — dengan pelayanan <em style={{ color: 'var(--color-gold-300)', fontStyle: 'normal' }}>amanah</em>,
          transparan, dan penuh perhatian.
        </p>

        {/* CTA */}
        <div className="hero__cta" ref={ctaRef}>
          <a
            href="#paket"
            className="btn btn--primary"
            id="hero-cta-paket"
          >
            Lihat Paket Tersedia
          </a>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn--ghost"
            id="hero-cta-wa"
          >
            Konsultasi via WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
