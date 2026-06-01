import { createPublicClient } from '@/lib/supabase/server';
import type { Package } from '@/types';
import { formatRupiah, formatDateShort, getRemainingSeats, generateWAUrl } from '@/lib/utils';

function PackageCardSkeleton() {
  return (
    <div className="package-card" aria-hidden="true">
      <div className="package-card__image skeleton" />
      <div className="package-card__body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        <div className="skeleton" style={{ height: '13px', width: '60px', borderRadius: 'var(--radius-sm)' }} />
        <div className="skeleton" style={{ height: '22px', width: '80%', borderRadius: 'var(--radius-sm)' }} />
        <div className="skeleton" style={{ height: '14px', width: '50%', borderRadius: 'var(--radius-sm)' }} />
        <div style={{ height: '1px', background: 'var(--color-border-light)' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div className="skeleton" style={{ height: '28px', width: '120px', borderRadius: 'var(--radius-sm)' }} />
          <div className="skeleton" style={{ height: '32px', width: '80px', borderRadius: 'var(--radius-pill)' }} />
        </div>
      </div>
    </div>
  );
}

function PackageCard({ pkg }: { pkg: Package }) {
  const remaining = getRemainingSeats(pkg.quota, pkg.booked_count);
  const isUmroh = pkg.type === 'umroh';
  const waUrl = generateWAUrl(pkg.name);

  // Gradient per kategori
  const gradientMap: Record<string, string> = {
    furoda: 'linear-gradient(135deg, var(--color-forest-900) 0%, #2A1810 100%)',
    vip:    'linear-gradient(135deg, var(--color-forest-800) 0%, var(--color-forest-600) 100%)',
    reguler:'linear-gradient(135deg, var(--color-forest-700) 0%, var(--color-forest-500) 100%)',
  };

  const bgGradient = gradientMap[pkg.category] ?? gradientMap.reguler;

  return (
    <article className="package-card" id={`pkg-card-${pkg.slug}`}>
      {/* Image area */}
      <div className="package-card__image" style={{ background: bgGradient }}>
        <div className="package-card__image-overlay" />

        {/* Badge */}
        <div className="package-card__badge">
          <span
            className="badge"
            style={isUmroh
              ? { background: 'var(--color-gold-500)', color: 'var(--color-forest-800)', border: 'none' }
              : { background: 'rgba(250,249,246,0.15)', color: 'var(--color-text-inverse)', border: '1px solid rgba(250,249,246,0.3)' }
            }
          >
            {isUmroh ? 'Umroh' : 'Haji Khusus'}
          </span>
          {pkg.category !== 'reguler' && (
            <span
              className="badge"
              style={{ marginLeft: 'var(--space-1)', background: 'rgba(196,163,90,0.2)', color: 'var(--color-gold-300)', border: '1px solid rgba(196,163,90,0.3)' }}
            >
              {pkg.category === 'furoda' ? 'Furoda' : 'VIP'}
            </span>
          )}
        </div>

        {/* Ornament */}
        <div
          style={{
            position: 'absolute',
            bottom: 'var(--space-3)',
            right: 'var(--space-3)',
            color: 'rgba(250,249,246,0.15)',
            fontSize: '3rem',
            lineHeight: 1,
            fontFamily: 'var(--font-display)',
            fontStyle: 'italic',
            pointerEvents: 'none',
            userSelect: 'none',
          }}
          aria-hidden="true"
        >
          ✦
        </div>
      </div>

      {/* Body */}
      <div className="package-card__body">
        <p className="package-card__type">{pkg.duration_days} Hari</p>
        <h3 className="package-card__name">{pkg.name}</h3>

        <div className="package-card__meta">
          <span className="package-card__meta-item">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
            {formatDateShort(pkg.departure_date)}
          </span>
          {pkg.airline && (
            <span className="package-card__meta-item">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21 4 19.5 2.5c-1.5-1.5-3.5-1.5-5 0L11 6 2.8 4.2l-2 1.9L6 11 4 13l-3-1-1 1 4 5 5 4 1-1-1-3 2-2 4.9 5.2 1.9-2z"/>
              </svg>
              {pkg.airline}
            </span>
          )}
        </div>

        <div className="package-card__divider" />

        <div className="package-card__footer">
          <div>
            <p className="package-card__price-label">
              Mulai dari
            </p>
            <p className="package-card__price">{formatRupiah(pkg.price_full)}</p>
            <p className="package-card__seat">
              {remaining > 0
                ? `${remaining} seat tersisa`
                : <span style={{ color: 'var(--color-urgent-text)' }}>Penuh</span>
              }
            </p>
          </div>

          {isUmroh ? (
            <a
              href={`/paket/${pkg.slug}`}
              className="btn btn--dashboard-outline btn--sm"
              id={`pkg-booking-${pkg.slug}`}
              data-package-id={pkg.id}
              data-departure-date={pkg.departure_date}
              style={{ flexShrink: 0 }}
              aria-disabled={remaining === 0}
            >
              {remaining > 0 ? 'Booking' : 'Habis'}
            </a>
          ) : (
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--dashboard-outline btn--sm"
              id={`pkg-minat-${pkg.slug}`}
              style={{ flexShrink: 0 }}
            >
              Daftar Minat
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export async function PackageGrid() {
  let packages: Package[] = [];
  let error = false;

  try {
    // Gunakan createPublicClient — query publik tidak butuh auth/cookies
    const supabase = createPublicClient();

    const { data, error: dbError } = await supabase
      .from('packages')
      .select('*')
      .eq('is_active', true)
      .order('is_featured', { ascending: false })
      .order('departure_date', { ascending: true });

    if (dbError) {
      console.error('[PackageGrid] Supabase error:', JSON.stringify(dbError));
      throw dbError;
    }
    packages = (data as Package[]) ?? [];
  } catch (err) {
    console.error('[PackageGrid] Caught error:', err);
    error = true;
  }

  return (
    <section className="section" id="paket" aria-labelledby="paket-title">
      <div className="section__inner">
        {/* Eyebrow */}
        <div className="section__eyebrow">
          <span className="section__eyebrow-line" aria-hidden="true" />
          <span className="section__eyebrow-label">Paket Perjalanan</span>
        </div>

        <h2 className="section__title" id="paket-title">
          Pilih Perjalanan <em>Suci</em> Anda
        </h2>
        <p className="section__subtitle">
          Setiap paket dirancang dengan cermat untuk memberikan pengalaman ibadah yang khusyuk,
          nyaman, dan tak terlupakan.
        </p>

        {/* Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
            gap: 'var(--space-6)',
            marginTop: 'var(--space-10)',
          }}
          aria-label="Daftar paket perjalanan"
        >
          {error ? (
            // Error state
            <div
              style={{
                gridColumn: '1 / -1',
                textAlign: 'center',
                padding: 'var(--space-12)',
                color: 'var(--color-text-muted)',
              }}
            >
              <p>Gagal memuat paket. Silakan refresh halaman.</p>
            </div>
          ) : packages.length === 0 ? (
            // Loading skeleton
            <>
              <PackageCardSkeleton />
              <PackageCardSkeleton />
              <PackageCardSkeleton />
            </>
          ) : (
            packages.map((pkg) => <PackageCard key={pkg.id} pkg={pkg} />)
          )}
        </div>

        {/* Ornament divider */}
        <div className="ornament-divider" aria-hidden="true">✦ ✦ ✦</div>
      </div>
    </section>
  );
}
