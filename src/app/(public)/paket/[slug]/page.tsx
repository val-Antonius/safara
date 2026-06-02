import { createPublicClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Navbar } from '@/components/landing/Navbar';
import { Footer } from '@/components/landing/Footer';
import { DetailBookingCTA } from '@/components/landing/DetailBookingCTA';
import { formatRupiah, formatDate, getRemainingSeats } from '@/lib/utils';
import { Clock, Hotel, Plane, CheckCircle2, MapPin, ShieldAlert, ArrowLeft } from 'lucide-react';
import type { Package } from '@/types';
import type { Metadata } from 'next';

export const revalidate = 3600; // ISR: revalidate setiap 1 jam

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

// Generate static params for all active packages
export async function generateStaticParams() {
  try {
    const supabase = createPublicClient();
    const { data: packages } = await supabase
      .from('packages')
      .select('slug')
      .eq('is_active', true);

    if (!packages) return [];
    return packages.map((pkg) => ({
      slug: pkg.slug,
    }));
  } catch (err) {
    console.error('[generateStaticParams] Error fetching slugs:', err);
    return [];
  }
}

// Generate dynamic metadata for SEO
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const supabase = createPublicClient();
    const { data: pkg } = await supabase
      .from('packages')
      .select('*')
      .eq('slug', slug)
      .eq('is_active', true)
      .single();

    if (!pkg) {
      return {
        title: 'Paket Tidak Ditemukan | Safara',
        description: 'Detail paket perjalanan ibadah tidak ditemukan.',
      };
    }

    return {
      title: `${pkg.name} | Safara`,
      description: pkg.description || `Detail paket perjalanan ibadah ${pkg.name} bersama Safara.`,
    };
  } catch {
    return {
      title: 'Detail Paket | Safara',
      description: 'Detail paket perjalanan ibadah bersama Safara.',
    };
  }
}

export default async function PackageDetailPage({ params }: PageProps) {
  const { slug } = await params;
  
  const supabase = createPublicClient();
  const { data: pkg, error } = await supabase
    .from('packages')
    .select('*')
    .eq('slug', slug)
    .eq('is_active', true)
    .single();

  if (error || !pkg) {
    notFound();
  }

  const p = pkg as Package;
  const remainingSeats = getRemainingSeats(p.quota, p.booked_count);
  const isUmroh = p.type === 'umroh';

  // Gradient background mapping based on category
  const gradientMap: Record<string, string> = {
    furoda: 'linear-gradient(135deg, var(--color-forest-900) 0%, #2A1810 100%)',
    vip:    'linear-gradient(135deg, var(--color-forest-800) 0%, var(--color-forest-600) 100%)',
    reguler:'linear-gradient(135deg, var(--color-forest-700) 0%, var(--color-forest-500) 100%)',
  };
  const bgGradient = gradientMap[p.category] ?? gradientMap.reguler;

  return (
    <>
      <Navbar />

      <main className="package-detail">
        {/* Banner Hero */}
        <section className="package-detail__hero" style={{ background: bgGradient }}>
          <div className="package-detail__hero-inner">
            <Link href="/#paket" className="package-detail__back-link">
              <ArrowLeft size={16} />
              <span>Kembali ke Pilihan Paket</span>
            </Link>

            <div className="package-detail__badge-row">
              <span
                className="badge"
                style={isUmroh
                  ? { background: 'var(--color-gold-500)', color: 'var(--color-forest-800)', border: 'none' }
                  : { background: 'rgba(250,249,246,0.15)', color: 'var(--color-text-inverse)', border: '1px solid rgba(250,249,246,0.3)' }
                }
              >
                {isUmroh ? 'Umroh' : 'Haji Khusus'}
              </span>
              <span
                className="badge"
                style={{ background: 'rgba(196,163,90,0.2)', color: 'var(--color-gold-300)', border: '1px solid rgba(196,163,90,0.3)' }}
              >
                {p.category.toUpperCase()}
              </span>
            </div>

            <h1 className="package-detail__title">
              {p.name.split(' ').map((word, idx) => {
                // Memberikan style italic pada kata tengah/kunci untuk editorial style
                if (idx === Math.floor(p.name.split(' ').length / 2)) {
                  return <em key={idx}>{word} </em>;
                }
                return word + ' ';
              })}
            </h1>

            <p className="package-detail__subtitle">
              {p.description || 'Nikmati perjalanan ibadah yang amanah, khusyuk, dan dipenuhi keberkahan bersama Safara.'}
            </p>
          </div>
        </section>

        {/* Content Section */}
        <section className="package-detail__content-grid">
          {/* Left Side: Details */}
          <div>
            {/* Akomodasi & Transportasi Card */}
            <div className="package-detail__card">
              <h2 className="package-detail__section-title">
                <Hotel size={20} /> Akomodasi & Penerbangan
              </h2>
              <div className="package-detail__features-grid" style={{ marginTop: 'var(--space-4)' }}>
                {p.hotel_makkah && (
                  <div className="package-detail__feature-item">
                    <div className="package-detail__feature-icon">✦</div>
                    <div>
                      <h3 className="package-detail__feature-title">Hotel Makkah</h3>
                      <p className="package-detail__feature-desc">{p.hotel_makkah}</p>
                    </div>
                  </div>
                )}
                {p.hotel_madinah && (
                  <div className="package-detail__feature-item">
                    <div className="package-detail__feature-icon">✦</div>
                    <div>
                      <h3 className="package-detail__feature-title">Hotel Madinah</h3>
                      <p className="package-detail__feature-desc">{p.hotel_madinah}</p>
                    </div>
                  </div>
                )}
                {p.airline && (
                  <div className="package-detail__feature-item">
                    <div className="package-detail__feature-icon">
                      <Plane size={16} />
                    </div>
                    <div>
                      <h3 className="package-detail__feature-title">Maskapai Penerbangan</h3>
                      <p className="package-detail__feature-desc">{p.airline}</p>
                    </div>
                  </div>
                )}
                <div className="package-detail__feature-item">
                  <div className="package-detail__feature-icon">
                    <Clock size={16} />
                  </div>
                  <div>
                    <h3 className="package-detail__feature-title">Durasi Perjalanan</h3>
                    <p className="package-detail__feature-desc">{p.duration_days} Hari</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Inclusions / Exclusions */}
            <div className="package-detail__card">
              <h2 className="package-detail__section-title">
                <CheckCircle2 size={20} /> Layanan & Fasilitas
              </h2>
              <div className="package-detail__features-grid" style={{ marginTop: 'var(--space-4)' }}>
                <div className="package-detail__feature-item">
                  <div className="package-detail__feature-icon" style={{ color: 'var(--color-success-icon)' }}>✓</div>
                  <div>
                    <h3 className="package-detail__feature-title">Visa Perjalanan</h3>
                    <p className="package-detail__feature-desc">
                      {p.includes_visa ? 'Sudah Termasuk' : 'Belum Termasuk'}
                    </p>
                  </div>
                </div>
                <div className="package-detail__feature-item">
                  <div className="package-detail__feature-icon" style={{ color: 'var(--color-success-icon)' }}>✓</div>
                  <div>
                    <h3 className="package-detail__feature-title">Vaksinasi Meningitis</h3>
                    <p className="package-detail__feature-desc">
                      {p.includes_vaccine ? 'Sudah Termasuk' : 'Belum Termasuk'}
                    </p>
                  </div>
                </div>
                <div className="package-detail__feature-item">
                  <div className="package-detail__feature-icon" style={{ color: 'var(--color-success-icon)' }}>✓</div>
                  <div>
                    <h3 className="package-detail__feature-title">Pemandu Ibadah (Muthawwif)</h3>
                    <p className="package-detail__feature-desc">Pendampingan penuh secara profesional selama ibadah</p>
                  </div>
                </div>
                <div className="package-detail__feature-item">
                  <div className="package-detail__feature-icon" style={{ color: 'var(--color-success-icon)' }}>✓</div>
                  <div>
                    <h3 className="package-detail__feature-title">Air Zam-Zam</h3>
                    <p className="package-detail__feature-desc">Mendapatkan air Zam-Zam (jika diizinkan otoritas penerbangan)</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Itinerary */}
            {p.itinerary_json && p.itinerary_json.length > 0 && (
              <div className="package-detail__card">
                <h2 className="package-detail__section-title">
                  <MapPin size={20} /> Itinerary Perjalanan
                </h2>
                <div className="itinerary-timeline">
                  {p.itinerary_json.map((item, idx) => (
                    <div key={idx} className="itinerary-item">
                      <div className="itinerary-item__dot" />
                      <div className="itinerary-item__day">
                        <span className="itinerary-item__day-label">HARI</span>
                        <span className="itinerary-item__day-num">{item.day}</span>
                      </div>
                      <div className="itinerary-item__content">
                        <div className="itinerary-item__header">
                          <h3 className="itinerary-item__title">{item.title}</h3>
                          {item.location && (
                            <div className="itinerary-item__loc">
                              <MapPin size={12} />
                              <span>{item.location}</span>
                            </div>
                          )}
                        </div>
                        <p className="itinerary-item__desc">{item.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Side: Booking Card */}
          <aside className="sticky-card">
            <div className="package-detail__card" style={{ borderTop: '4px solid var(--color-gold-500)' }}>
              <div className="sticky-card__price-section">
                <p className="sticky-card__price-label">Biaya Perjalanan</p>
                <p className="sticky-card__price">{formatRupiah(p.price_full)}</p>
              </div>

              <div className="sticky-card__details">
                <div className="sticky-card__detail-row">
                  <span className="sticky-card__detail-label">DP Awal</span>
                  <span className="sticky-card__detail-value">{formatRupiah(p.price_dp)}</span>
                </div>
                <div className="sticky-card__detail-row">
                  <span className="sticky-card__detail-label">Tanggal Keberangkatan</span>
                  <span className="sticky-card__detail-value">{formatDate(p.departure_date)}</span>
                </div>
                <div className="sticky-card__detail-row">
                  <span className="sticky-card__detail-label">Tanggal Kepulangan</span>
                  <span className="sticky-card__detail-value">{formatDate(p.return_date)}</span>
                </div>
                <div className="sticky-card__detail-row">
                  <span className="sticky-card__detail-label">Ketersediaan Seat</span>
                  <span
                    className="sticky-card__detail-value"
                    style={remainingSeats <= 5 ? { color: 'var(--color-urgent-text)', fontWeight: 'bold' } : {}}
                  >
                    {remainingSeats > 0 ? `${remainingSeats} Seat Tersisa` : 'Penuh'}
                  </span>
                </div>
              </div>

              <div style={{ marginTop: 'var(--space-6)' }}>
                <DetailBookingCTA
                  packageId={p.id}
                  departureDate={p.departure_date}
                  packageType={p.type}
                  packageName={p.name}
                  remainingSeats={remainingSeats}
                />
              </div>

              {remainingSeats <= 5 && remainingSeats > 0 && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 'var(--space-2)',
                    marginTop: 'var(--space-4)',
                    background: 'var(--color-urgent-bg)',
                    border: '1px solid var(--color-urgent-border)',
                    borderRadius: 'var(--radius-md)',
                    padding: 'var(--space-3)',
                    fontSize: 'var(--text-xs)',
                    color: 'var(--color-urgent-text)',
                  }}
                >
                  <ShieldAlert size={14} style={{ flexShrink: 0 }} />
                  <span>Segera lakukan pemesanan! Seat tersisa kurang dari 5 kursi.</span>
                </div>
              )}

              <p
                style={{
                  textAlign: 'center',
                  fontSize: 'var(--text-xs)',
                  color: 'var(--color-text-muted)',
                  marginTop: 'var(--space-4)',
                }}
              >
                Butuh bantuan?{' '}
                <a
                  href={`https://wa.me/6281389168818?text=Halo%20Safara,%20saya%20ingin%20bertanya%20mengenai%20paket%20${encodeURIComponent(p.name)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: 'var(--color-forest-600)', textDecoration: 'underline' }}
                >
                  Hubungi Layanan CS
                </a>
              </p>
            </div>
          </aside>
        </section>
      </main>

      <Footer />
    </>
  );
}
