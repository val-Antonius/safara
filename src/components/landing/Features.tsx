export function Features() {
  const features = [
    {
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
        </svg>
      ),
      title: 'Terdaftar & Berizin Resmi',
      description: 'Safara beroperasi sebagai PPIU yang telah mendapatkan izin resmi dari Kementerian Agama RI, menjamin keamanan dan keabsahan perjalanan Anda.',
    },
    {
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
        </svg>
      ),
      title: 'Pemrosesan Visa Cepat',
      description: 'Tim berpengalaman kami memproses visa Umroh dan Haji Khusus dengan tingkat keberhasilan 100%, tepat waktu sebelum keberangkatan.',
    },
    {
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
        </svg>
      ),
      title: 'Muthawwif Berpengalaman',
      description: 'Setiap rombongan didampingi muthawwif (pembimbing ibadah) bersertifikat yang fasih bahasa Arab dan berpengalaman lebih dari 10 tahun.',
    },
    {
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>
        </svg>
      ),
      title: 'Dashboard Digital Transparan',
      description: 'Pantau status perjalanan, dokumen, dan pembayaran secara real-time melalui platform digital kami yang modern dan mudah digunakan.',
    },
    {
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
        </svg>
      ),
      title: 'Akomodasi Pilihan Terbaik',
      description: 'Hotel bintang 4-5 dengan jarak sangat dekat ke Masjidil Haram dan Masjid Nabawi, dipilih berdasarkan kualitas layanan dan kenyamanan jemaah.',
    },
    {
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13 19.79 19.79 0 0 1 1.61 4.38 2 2 0 0 1 3.6 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 9.91a16 16 0 0 0 6 6l.92-.92a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
        </svg>
      ),
      title: 'Dukungan 24 Jam',
      description: 'Tim CS kami siap membantu Anda kapan pun — sebelum, selama, dan setelah perjalanan. Jangan ragu untuk menghubungi kami.',
    },
  ];

  return (
    <section className="section" id="keunggulan" style={{ background: 'var(--color-ivory-warm)' }} aria-labelledby="features-title">
      <div className="section__inner">
        {/* Eyebrow */}
        <div className="section__eyebrow">
          <span className="section__eyebrow-line" aria-hidden="true" />
          <span className="section__eyebrow-label">Mengapa Safara</span>
        </div>

        <h2 className="section__title" id="features-title">
          Perjalanan Suci yang <em>Amanah</em>
        </h2>
        <p className="section__subtitle">
          Kami memahami bahwa perjalanan ibadah bukan sekadar wisata. Ini adalah
          momen paling sakral dalam kehidupan — dan Anda berhak mendapatkan yang terbaik.
        </p>

        {/* Grid fitur */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: 'var(--space-6)',
            marginTop: 'var(--space-10)',
          }}
        >
          {features.map((feature, index) => (
            <div
              key={index}
              className="glass-card"
              style={{ padding: 'var(--space-5)' }}
            >
              {/* Icon */}
              <div
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--color-forest-800)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--color-gold-400)',
                  marginBottom: 'var(--space-4)',
                }}
                aria-hidden="true"
              >
                {feature.icon}
              </div>

              <h3
                style={{
                  fontSize: 'var(--text-heading-sm)',
                  fontWeight: 'var(--font-weight-semibold)',
                  color: 'var(--color-forest-800)',
                  marginBottom: 'var(--space-2)',
                }}
              >
                {feature.title}
              </h3>
              <p
                style={{
                  fontSize: 'var(--text-body-sm)',
                  color: 'var(--color-text-secondary)',
                  lineHeight: 'var(--line-height-relaxed)',
                }}
              >
                {feature.description}
              </p>
            </div>
          ))}
        </div>

        {/* Stats */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: 'var(--space-6)',
            marginTop: 'var(--space-12)',
            padding: 'var(--space-8)',
            background: 'var(--color-forest-800)',
            borderRadius: 'var(--radius-xl)',
          }}
        >
          {[
            { value: '5.000+', label: 'Jemaah Diberangkatkan' },
            { value: '100%', label: 'Visa Terproses' },
            { value: '15+', label: 'Tahun Pengalaman' },
            { value: '4.9★', label: 'Rating Kepuasan' },
          ].map((stat, i) => (
            <div key={i} style={{ textAlign: 'center' }}>
              <p
                style={{
                  fontSize: 'var(--text-heading-xl)',
                  fontWeight: 'var(--font-weight-bold)',
                  color: 'var(--color-gold-400)',
                  lineHeight: 1,
                }}
              >
                {stat.value}
              </p>
              <p
                style={{
                  fontSize: 'var(--text-caption)',
                  color: 'var(--color-text-inverse-muted)',
                  marginTop: 'var(--space-2)',
                }}
              >
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
