/**
 * Ticker — Pure CSS marquee
 * Sesuai DesignRules.md §8.3: tidak menggunakan JS untuk animasi
 */
export function Ticker() {
  const items = [
    'Terdaftar & Berizin Resmi Kemenag RI',
    'Lebih dari 5.000 Jemaah Diberangkatkan',
    'Visa Umroh 100% Terproses',
    'Pendampingan Muthawwif Profesional',
    'Akomodasi Bintang 4 & 5',
    'Sistem Manajemen Digital Transparan',
    'Layanan 24 Jam untuk Jemaah',
  ];

  return (
    <div className="ticker" aria-label="Informasi Safara" role="marquee">
      <div className="ticker__track" aria-hidden="true">
        {/* Duplikat dua kali untuk seamless loop */}
        <div className="ticker__content">
          {items.map((item, i) => (
            <span key={`a-${i}`} className="ticker__content-group">
              <span className="ticker__item">{item}</span>
              <span className="ticker__separator" aria-hidden="true">✦</span>
            </span>
          ))}
        </div>
        <div className="ticker__content" aria-hidden="true">
          {items.map((item, i) => (
            <span key={`b-${i}`} className="ticker__content-group">
              <span className="ticker__item">{item}</span>
              <span className="ticker__separator" aria-hidden="true">✦</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
