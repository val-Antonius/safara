import { Suspense } from 'react';
import { Navbar } from '@/components/landing/Navbar';
import { Hero } from '@/components/landing/Hero';
import { Ticker } from '@/components/landing/Ticker';
import { PackageGrid } from '@/components/landing/PackageGrid';
import { Features } from '@/components/landing/Features';
import { Testimonial } from '@/components/landing/Testimonial';
import { Footer } from '@/components/landing/Footer';

export const revalidate = 3600; // ISR: revalidate setiap 1 jam

export default function LandingPage() {
  return (
    <>
      {/* Navbar fixed di atas */}
      <Navbar />

      {/* Main content */}
      <main>
        {/* Hero — full viewport */}
        <Hero />

        {/* Ticker di bawah hero */}
        <Ticker />

        {/* Katalog Paket — Server Component dengan Supabase */}
        <Suspense
          fallback={
            <section className="section">
              <div className="section__inner">
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                    gap: 'var(--space-6)',
                    marginTop: 'var(--space-10)',
                  }}
                >
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="skeleton"
                      style={{ height: '360px', borderRadius: 'var(--radius-xl)' }}
                    />
                  ))}
                </div>
              </div>
            </section>
          }
        >
          <PackageGrid />
        </Suspense>

        {/* Section Keunggulan */}
        <Features />

        {/* Testimonial */}
        <Testimonial />
      </main>

      {/* Footer */}
      <Footer />
    </>
  );
}
