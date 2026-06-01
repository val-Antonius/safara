import { getInitials } from '@/lib/utils';

const testimonials = [
  {
    name: 'Hj. Siti Rahmawati',
    city: 'Jakarta Selatan',
    text: 'Alhamdulillah, perjalanan umroh bersama Safara sangat berkesan. Muthawwif-nya sabar dan selalu siap membantu. Hotel sangat dekat Masjidil Haram, saya bisa sholat jamaah 5 waktu dengan mudah. Insyaallah mau daftar lagi!',
    package: 'Umroh Reguler Maret 2024',
    rating: 5,
  },
  {
    name: 'H. Bambang Kurniawan',
    city: 'Surabaya',
    text: 'Sistem digitalnya luar biasa. Saya bisa tracking status dokumen dan pembayaran dari handphone. Tidak ada yang tidak transparan. Ini yang membuat Safara beda dari travel lain yang pernah saya coba.',
    package: 'Umroh VIP September 2024',
    rating: 5,
  },
  {
    name: 'Dr. Farah Amalia',
    city: 'Bandung',
    text: 'Sebagai dokter yang sibuk, saya sangat menghargai kemudahan proses dokumen online. Tim CS responsif 24 jam. Perjalanan haji khusus saya berjalan sangat lancar dari awal hingga akhir.',
    package: 'Haji Khusus Furoda 2024',
    rating: 5,
  },
  {
    name: 'Ust. Ahmad Fauzi',
    city: 'Yogyakarta',
    text: 'Saya sudah ajak 3 kelompok pengajian bersama Safara. Setiap kali hasilnya memuaskan. Pelayanannya konsisten, akomodasi sesuai janji, tidak ada yang dikurangi dari yang dijanjikan.',
    package: 'Umroh Reguler Desember 2024',
    rating: 5,
  },
];

function StarRating({ count }: { count: number }) {
  return (
    <div style={{ display: 'flex', gap: '2px' }} aria-label={`Rating ${count} bintang`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <svg
          key={i}
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill={i < count ? 'var(--color-gold-400)' : 'none'}
          stroke="var(--color-gold-400)"
          strokeWidth="2"
          aria-hidden="true"
        >
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ))}
    </div>
  );
}

export function Testimonial() {
  return (
    <section
      className="section"
      id="testimoni"
      style={{ background: 'var(--color-forest-800)' }}
      aria-labelledby="testimoni-title"
    >
      <div className="section__inner">
        {/* Eyebrow */}
        <div className="section__eyebrow">
          <span
            className="section__eyebrow-line"
            style={{ background: 'var(--color-gold-400)' }}
            aria-hidden="true"
          />
          <span
            className="section__eyebrow-label"
            style={{ color: 'var(--color-gold-400)' }}
          >
            Kata Mereka
          </span>
        </div>

        <h2
          className="section__title"
          id="testimoni-title"
          style={{ color: 'var(--color-text-inverse)' }}
        >
          Kisah Perjalanan <em style={{ color: 'var(--color-gold-300)' }}>yang Mengubah</em>
        </h2>
        <p
          className="section__subtitle"
          style={{ color: 'var(--color-text-inverse-muted)' }}
        >
          Ribuan jemaah telah mempercayakan perjalanan ibadah mereka kepada Safara.
          Inilah cerita sebagian dari mereka.
        </p>

        {/* Testimonial Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: 'var(--space-5)',
            marginTop: 'var(--space-10)',
          }}
        >
          {testimonials.map((t, index) => (
            <figure
              key={index}
              style={{
                background: 'rgba(250, 249, 246, 0.05)',
                border: '1px solid rgba(250, 249, 246, 0.08)',
                borderRadius: 'var(--radius-xl)',
                padding: 'var(--space-6)',
                margin: 0,
              }}
            >
              {/* Quote mark */}
              <div
                aria-hidden="true"
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '3rem',
                  color: 'var(--color-gold-500)',
                  opacity: 0.6,
                  lineHeight: 0.8,
                  marginBottom: 'var(--space-4)',
                }}
              >
                &ldquo;
              </div>

              <StarRating count={t.rating} />

              {/* Quote text */}
              <blockquote
                style={{
                  fontFamily: 'var(--font-display)',
                  fontStyle: 'italic',
                  fontSize: 'var(--text-body-md)',
                  color: 'var(--color-text-inverse)',
                  lineHeight: 'var(--line-height-relaxed)',
                  margin: 'var(--space-4) 0',
                  borderLeft: 'none',
                  padding: 0,
                }}
              >
                {t.text}
              </blockquote>

              {/* Package */}
              <p
                style={{
                  fontSize: 'var(--text-label)',
                  color: 'var(--color-gold-400)',
                  textTransform: 'uppercase',
                  letterSpacing: 'var(--tracking-wide)',
                  marginBottom: 'var(--space-4)',
                }}
              >
                {t.package}
              </p>

              {/* Author */}
              <figcaption
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 'var(--space-3)',
                  borderTop: '1px solid rgba(250,249,246,0.08)',
                  paddingTop: 'var(--space-4)',
                }}
              >
                <div
                  className="sidebar__avatar"
                  aria-label={`Avatar ${t.name}`}
                  style={{ flexShrink: 0 }}
                >
                  {getInitials(t.name)}
                </div>
                <div>
                  <p
                    style={{
                      fontSize: 'var(--text-body-sm)',
                      fontWeight: 'var(--font-weight-semibold)',
                      color: 'var(--color-text-inverse)',
                    }}
                  >
                    {t.name}
                  </p>
                  <p
                    style={{
                      fontSize: 'var(--text-xs)',
                      color: 'var(--color-text-inverse-muted)',
                    }}
                  >
                    {t.city}
                  </p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
