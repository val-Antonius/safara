import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { CountdownCard } from '@/components/dashboard/CountdownCard';
import { DocumentCard } from '@/components/dashboard/DocumentCard';
import { formatRupiah, formatDate, generateWAUrl, getRemainingSeats } from '@/lib/utils';
import type { Booking, Package, Payment, Document } from '@/types';

export const metadata = {
  title: 'Dashboard Saya',
};

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  if (!authUser) redirect('/login');

  // Ambil booking aktif (yang belum completed/cancelled)
  const { data: bookingData } = await supabase
    .from('bookings')
    .select(`
      *,
      package:packages(*),
      payments(*),
      documents(*)
    `)
    .eq('user_id', authUser.id)
    .not('status', 'in', '("completed","cancelled")')
    .order('booked_at', { ascending: false })
    .limit(1)
    .single();

  const booking = bookingData as (Booking & { package: Package; payments: Payment[]; documents: Document[] }) | null;
  const waUrl = generateWAUrl(booking?.package?.name);

  // Tidak ada booking aktif → tampil paket-paket yang tersedia
  if (!booking) {
    const { data: packagesData } = await supabase
      .from('packages')
      .select('*')
      .eq('is_active', true)
      .order('is_featured', { ascending: false })
      .order('departure_date', { ascending: true });

    return <NoBookingState packages={(packagesData as Package[]) ?? []} />;
  }

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 'var(--space-6)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-2)' }}>
          <h1 style={{ fontSize: 'var(--text-heading-xl)', fontWeight: 'var(--font-weight-bold)', color: 'var(--color-forest-800)' }}>
            Status Perjalanan
          </h1>
          <StatusBadge status={booking.status} />
        </div>
        <p style={{ fontSize: 'var(--text-body-sm)', color: 'var(--color-text-muted)' }}>
          Kode Booking: <strong style={{ color: 'var(--color-forest-700)' }}>{booking.booking_code}</strong>
          {' · '}
          {booking.package?.name}
        </p>
      </div>

      {/* Status-sentris konten */}
      <StatusContent booking={booking} waUrl={waUrl} />
    </div>
  );
}

// ============================================================
// STATUS-SPECIFIC CONTENT
// ============================================================

function StatusContent({
  booking,
  waUrl,
}: {
  booking: Booking & { package: Package; payments: Payment[]; documents: Document[] };
  waUrl: string;
}) {
  const { status } = booking;

  switch (status) {
    case 'pending_payment':
      return <PendingPaymentState booking={booking} waUrl={waUrl} />;

    case 'dp_paid':
      return <DPPaidState booking={booking} />;

    case 'docs_pending':
    case 'docs_in_review':
      return <DocsState booking={booking} />;

    case 'docs_verified':
      return <DocsVerifiedState booking={booking} />;

    case 'siskopatuh_processing':
      return <SiskopatuhProcessingState booking={booking} />;

    case 'siskopatuh_registered':
    case 'ready_to_depart':
      return <ReadyState booking={booking} />;

    case 'departed':
      return <DepartedState booking={booking} />;

    default:
      return null;
  }
}

// --- State: Belum ada booking ---
function NoBookingState({ packages }: { packages: Package[] }) {
  return (
    <div>
      <div style={{ marginBottom: 'var(--space-6)' }}>
        <h1 style={{ fontSize: 'var(--text-heading-xl)', fontWeight: 'var(--font-weight-bold)', color: 'var(--color-forest-800)', marginBottom: 'var(--space-2)' }}>
          Selamat Datang di Safara
        </h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-body-sm)' }}>
          Mulai perjalanan suci Anda dengan memilih paket yang sesuai dengan kebutuhan Anda.
        </p>
      </div>

      <div style={{ marginTop: 'var(--space-6)' }}>
        <h2 style={{ fontSize: 'var(--text-heading-md)', fontWeight: 'var(--font-weight-bold)', color: 'var(--color-forest-800)', marginBottom: 'var(--space-4)' }}>
          Pilihan Paket Perjalanan Tersedia
        </h2>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: 'var(--space-5)',
          }}
        >
          {packages.length === 0 ? (
            <div className="widget-card" style={{ gridColumn: '1 / -1', padding: 'var(--space-8)', textAlign: 'center' }}>
              <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-body-sm)' }}>
                Belum ada paket perjalanan yang aktif saat ini.
              </p>
            </div>
          ) : (
            packages.map((pkg) => {
              const remaining = getRemainingSeats(pkg.quota, pkg.booked_count);
              const isUmroh = pkg.type === 'umroh';
              const waUrl = generateWAUrl(pkg.name);

              return (
                <div
                  key={pkg.id}
                  className="glass-card"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    padding: 'var(--space-5)',
                    borderRadius: 'var(--radius-lg)',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <div>
                    {/* Header: Type and category badges */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-3)' }}>
                      <span style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--font-weight-semibold)', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-wide)' }}>
                        {pkg.duration_days} Hari
                      </span>
                      <div style={{ display: 'flex', gap: 'var(--space-1)' }}>
                        <span
                          className="badge"
                          style={isUmroh
                            ? { background: 'var(--color-gold-100)', color: 'var(--color-gold-600)', border: '1px solid var(--color-gold-300)' }
                            : { background: 'var(--color-forest-100)', color: 'var(--color-forest-800)', border: '1px solid var(--color-forest-300)' }
                          }
                        >
                          {isUmroh ? 'Umroh' : 'Haji Khusus'}
                        </span>
                        {pkg.category !== 'reguler' && (
                          <span
                            className="badge"
                            style={{ background: 'var(--color-gold-100)', color: 'var(--color-gold-600)', border: '1px solid var(--color-gold-300)' }}
                          >
                            {pkg.category.toUpperCase()}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Title */}
                    <h3 style={{ fontSize: 'var(--text-heading-md)', fontWeight: 'var(--font-weight-bold)', color: 'var(--color-forest-800)', marginBottom: 'var(--space-3)', lineHeight: 'var(--line-height-snug)' }}>
                      {pkg.name}
                    </h3>

                    {/* Details */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', marginBottom: 'var(--space-4)', fontSize: 'var(--text-body-sm)', color: 'var(--color-text-secondary)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: 'var(--color-text-muted)' }}>Keberangkatan</span>
                        <span style={{ fontWeight: 'var(--font-weight-medium)' }}>{formatDate(pkg.departure_date)}</span>
                      </div>
                      {pkg.airline && (
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ color: 'var(--color-text-muted)' }}>Maskapai</span>
                          <span style={{ fontWeight: 'var(--font-weight-medium)' }}>{pkg.airline}</span>
                        </div>
                      )}
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: 'var(--color-text-muted)' }}>Ketersediaan</span>
                        <span
                          style={remaining <= 5 ? { color: 'var(--color-urgent-text)', fontWeight: 'bold' } : { fontWeight: 'var(--font-weight-medium)' }}
                        >
                          {remaining > 0 ? `${remaining} Seat Tersisa` : 'Penuh'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Footer: Price and Booking CTAs */}
                  <div style={{ borderTop: '1px solid var(--color-border-light)', paddingTop: 'var(--space-3)', marginTop: 'var(--space-2)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 'var(--space-3)' }}>
                      <div>
                        <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>Mulai dari</span>
                        <p style={{ fontSize: 'var(--text-heading-lg)', fontWeight: 'var(--font-weight-bold)', color: 'var(--color-forest-800)' }}>
                          {formatRupiah(pkg.price_full)}
                        </p>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                      {isUmroh ? (
                        <>
                          <Link
                            href={`/paket/${pkg.slug}`}
                            className="btn btn--dashboard-outline btn--sm"
                            style={{ flex: 1 }}
                          >
                            Detail
                          </Link>
                          <Link
                            href={`/dashboard/detail?booking=new&package_id=${pkg.id}`}
                            className="btn btn--dashboard-primary btn--sm"
                            style={{ flex: 1 }}
                            aria-disabled={remaining === 0}
                          >
                            Pesan
                          </Link>
                        </>
                      ) : (
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn--dashboard-primary btn--sm"
                          style={{ flex: 1 }}
                        >
                          Daftar Minat (WA)
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

// --- State: Menunggu Pembayaran DP ---
function PendingPaymentState({
  booking,
  waUrl,
}: {
  booking: Booking & { package: Package; payments: Payment[] };
  waUrl: string;
}) {
  return (
    <div className="dashboard-grid" style={{ gap: 'var(--space-5)' }}>
      {/* Countdown */}
      <CountdownCard
        packageName={booking.package?.name ?? 'Paket Anda'}
        bookedAt={booking.booked_at}
        bookingCode={booking.booking_code}
      />

      {/* Instruksi bayar */}
      <div className="widget-card">
        <div className="widget-card__header">
          <span className="widget-card__title">Instruksi Pembayaran DP</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {/* Total */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 'var(--space-4)', background: 'var(--color-forest-50)', borderRadius: 'var(--radius-md)' }}>
            <span style={{ fontSize: 'var(--text-body-sm)', color: 'var(--color-text-secondary)' }}>
              {booking.payment_type === 'dp' ? `Jumlah DP (${booking.package?.dp_percentage ?? 30}%)` : 'Total Pembayaran'}
            </span>
            <span style={{ fontSize: 'var(--text-heading-md)', fontWeight: 'var(--font-weight-bold)', color: 'var(--color-forest-800)' }}>
              {formatRupiah(booking.dp_amount)}
            </span>
          </div>

          {/* Info transfer */}
          <div style={{ fontSize: 'var(--text-body-sm)', color: 'var(--color-text-secondary)', lineHeight: 'var(--line-height-relaxed)' }}>
            <p style={{ marginBottom: 'var(--space-3)', fontWeight: 'var(--font-weight-medium)', color: 'var(--color-text-primary)' }}>
              Transfer ke salah satu rekening berikut:
            </p>
            {[
              { bank: 'BCA', no: '1234567890', name: 'PT Safara Perjalanan Haji' },
              { bank: 'Mandiri', no: '9876543210', name: 'PT Safara Perjalanan Haji' },
            ].map((acc) => (
              <div key={acc.bank} style={{ padding: 'var(--space-3)', border: '1px solid var(--color-border-normal)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--space-2)' }}>
                <p style={{ fontWeight: 'var(--font-weight-semibold)', color: 'var(--color-forest-700)' }}>{acc.bank}</p>
                <p style={{ fontFamily: 'monospace', fontSize: 'var(--text-body-md)', letterSpacing: '0.05em' }}>{acc.no}</p>
                <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-caption)' }}>{acc.name}</p>
              </div>
            ))}
          </div>

          {/* CTA konfirmasi via WA */}
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn--primary"
            id="dashboard-confirm-payment-wa"
            style={{ justifyContent: 'center' }}
          >
            Konfirmasi Pembayaran via WhatsApp
          </a>

          {/* Download invoice */}
          <a
            href={`/api/invoice?booking_id=${booking.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn--dashboard-outline"
            id="dashboard-download-invoice"
            style={{ justifyContent: 'center' }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
            Download Invoice PDF
          </a>
        </div>
      </div>
    </div>
  );
}

// --- State: DP Terverifikasi ---
function DPPaidState({
  booking,
}: {
  booking: Booking & { package: Package };
}) {
  return (
    <div className="dashboard-grid" style={{ gap: 'var(--space-5)' }}>
      {/* Notifikasi sukses */}
      <div
        style={{
          background: 'var(--color-success-bg)',
          border: '1px solid var(--color-success-border)',
          borderRadius: 'var(--radius-lg)',
          padding: 'var(--space-5)',
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-4)',
        }}
        role="status"
      >
        <div
          style={{
            width: '40px',
            height: '40px',
            background: 'var(--color-success-icon)',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            color: 'white',
          }}
          aria-hidden="true"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        </div>
        <div>
          <p style={{ fontWeight: 'var(--font-weight-semibold)', color: 'var(--color-success-text)', fontSize: 'var(--text-body-sm)' }}>
            Pembayaran DP Terverifikasi!
          </p>
          <p style={{ color: 'var(--color-success-text)', fontSize: 'var(--text-caption)', marginTop: 'var(--space-1)', opacity: 0.8 }}>
            Langkah selanjutnya: lengkapi dokumen perjalanan Anda
          </p>
        </div>
      </div>

      {/* CTA dokumen */}
      <div className="widget-card">
        <div className="widget-card__header">
          <span className="widget-card__title">Langkah Selanjutnya</span>
        </div>
        <p style={{ fontSize: 'var(--text-body-sm)', color: 'var(--color-text-secondary)', lineHeight: 'var(--line-height-relaxed)', marginBottom: 'var(--space-5)' }}>
          Segera lengkapi dokumen perjalanan Anda agar proses verifikasi bisa segera dilakukan
          oleh tim Safara.
        </p>
        <a href="/dashboard/dokumen" className="btn btn--dashboard-primary" id="dp-paid-goto-docs" style={{ display: 'inline-flex' }}>
          Lengkapi Dokumen Sekarang
        </a>
      </div>

      {/* Reminder pelunasan (jika payment_type = dp) */}
      {booking.payment_type === 'dp' && booking.remaining_amount > 0 && (
        <div
          style={{
            background: 'var(--color-warning-bg)',
            border: '1px solid var(--color-warning-border)',
            borderRadius: 'var(--radius-lg)',
            padding: 'var(--space-4) var(--space-5)',
          }}
        >
          <p style={{ fontSize: 'var(--text-caption)', fontWeight: 'var(--font-weight-semibold)', color: 'var(--color-warning-text)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-wide)', marginBottom: 'var(--space-2)' }}>
            Reminder Pelunasan
          </p>
          <p style={{ fontSize: 'var(--text-body-sm)', color: 'var(--color-warning-text)' }}>
            Sisa pembayaran: <strong>{formatRupiah(booking.remaining_amount)}</strong>
          </p>
          <p style={{ fontSize: 'var(--text-caption)', color: 'var(--color-warning-text)', marginTop: 'var(--space-1)', opacity: 0.8 }}>
            Pelunasan paling lambat H-14 keberangkatan ({formatDate(booking.package?.departure_date ?? '')})
          </p>
        </div>
      )}
    </div>
  );
}

// --- State: Upload/Review Dokumen ---
function DocsState({ booking }: { booking: Booking & { package: Package; documents: Document[] } }) {
  const inReview = booking.status === 'docs_in_review';

  return (
    <div className="dashboard-grid" style={{ gap: 'var(--space-5)' }}>
      {/* Premium, minimal inline notification banner */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-3)',
          padding: 'var(--space-3) var(--space-4)',
          background: inReview ? 'var(--color-info-bg)' : 'var(--color-warning-bg)',
          border: `1px solid ${inReview ? 'var(--color-info-border)' : 'var(--color-warning-border)'}`,
          borderRadius: 'var(--radius-md)',
          color: inReview ? 'var(--color-info-text)' : 'var(--color-warning-text)',
          fontSize: 'var(--text-caption)',
          lineHeight: 'var(--line-height-snug)',
        }}
        role="status"
      >
        {inReview ? (
          <>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0 }}>
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>
            </svg>
            <span><strong>Dokumen Sedang Diverifikasi:</strong> Tim Safara sedang memeriksa berkas Anda (estimasi 1-2 hari kerja).</span>
          </>
        ) : (
          <>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0 }}>
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="17"/>
            </svg>
            <span><strong>Lengkapi Dokumen Anda:</strong> Silakan unggah semua berkas wajib di bawah untuk memproses pendaftaran.</span>
          </>
        )}
      </div>

      {/* Dokumen list */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
          <h2 style={{ fontSize: 'var(--text-heading-sm)', fontWeight: 'var(--font-weight-semibold)', color: 'var(--color-forest-800)' }}>
            Checklist Dokumen
          </h2>
          <a href="/dashboard/dokumen" className="btn btn--dashboard-outline btn--sm" id="docs-state-goto-docs">
            Kelola Dokumen
          </a>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          {(['passport', 'ktp', 'kk', 'foto_3x4', 'vaccine_cert'] as const).map((docType) => {
            const doc = booking.documents?.find((d) => d.doc_type === docType);
            return <DocumentCard key={docType} docType={docType} document={doc} isRequired />;
          })}
        </div>
      </div>
    </div>
  );
}

// --- State: Dokumen Verified ---
function DocsVerifiedState({ booking }: { booking: Booking & { package: Package } }) {
  return (
    <div className="dashboard-grid" style={{ gap: 'var(--space-5)' }}>
      <div
        style={{
          background: 'var(--color-success-bg)',
          border: '1px solid var(--color-success-border)',
          borderRadius: 'var(--radius-lg)',
          padding: 'var(--space-5)',
        }}
        role="status"
      >
        <p style={{ fontWeight: 'var(--font-weight-semibold)', color: 'var(--color-success-text)', marginBottom: 'var(--space-2)' }}>
          ✓ Semua Dokumen Terverifikasi
        </p>
        <p style={{ fontSize: 'var(--text-body-sm)', color: 'var(--color-success-text)', opacity: 0.8 }}>
          Tim Safara akan segera memproses pendaftaran Anda ke SISKOPATUH Kemenag RI.
        </p>
      </div>
      <InfoCard booking={booking} />
    </div>
  );
}

// --- State: SISKOPATUH Processing ---
function SiskopatuhProcessingState({ booking }: { booking: Booking & { package: Package } }) {
  return (
    <div className="dashboard-grid" style={{ gap: 'var(--space-5)' }}>
      <div
        style={{
          background: 'var(--color-info-bg)',
          border: '1px solid var(--color-info-border)',
          borderRadius: 'var(--radius-lg)',
          padding: 'var(--space-5)',
        }}
        role="status"
      >
        <p style={{ fontWeight: 'var(--font-weight-semibold)', color: 'var(--color-info-text)', marginBottom: 'var(--space-2)' }}>
          ⏳ Sedang Diproses SISKOPATUH
        </p>
        <p style={{ fontSize: 'var(--text-body-sm)', color: 'var(--color-info-text)', opacity: 0.8, lineHeight: 'var(--line-height-relaxed)' }}>
          Staf Safara sedang menginput data Anda ke sistem SISKOPATUH Kementerian Agama RI.
          Estimasi: 3-5 hari kerja.
        </p>
      </div>
      <InfoCard booking={booking} />
    </div>
  );
}

// --- State: Registered / Ready to Depart ---
function ReadyState({ booking }: { booking: Booking & { package: Package } }) {
  return (
    <div className="dashboard-grid" style={{ gap: 'var(--space-5)' }}>
      <div
        style={{
          background: 'var(--color-forest-800)',
          borderRadius: 'var(--radius-xl)',
          padding: 'var(--space-6)',
          color: 'var(--color-text-inverse)',
        }}
        role="status"
      >
        <p style={{ fontSize: 'var(--text-label)', color: 'var(--color-gold-400)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-wide)', marginBottom: 'var(--space-3)' }}>
          ✓ Siap Berangkat
        </p>
        <p style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-display-sm)', fontStyle: 'italic', lineHeight: 'var(--line-height-snug)', color: 'var(--color-text-inverse)', marginBottom: 'var(--space-5)' }}>
          Semoga perjalanan ibadah Anda penuh berkah
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
          <div>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-inverse-muted)', marginBottom: 'var(--space-1)' }}>Tanggal Keberangkatan</p>
            <p style={{ fontSize: 'var(--text-body-sm)', fontWeight: 'var(--font-weight-semibold)', color: 'var(--color-gold-300)' }}>
              {booking.package?.departure_date ? formatDate(booking.package.departure_date) : '-'}
            </p>
          </div>
          <div>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-inverse-muted)', marginBottom: 'var(--space-1)' }}>Maskapai</p>
            <p style={{ fontSize: 'var(--text-body-sm)', fontWeight: 'var(--font-weight-semibold)', color: 'var(--color-text-inverse)' }}>
              {booking.package?.airline ?? '-'}
            </p>
          </div>
          <div>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-inverse-muted)', marginBottom: 'var(--space-1)' }}>Hotel Makkah</p>
            <p style={{ fontSize: 'var(--text-body-sm)', color: 'var(--color-text-inverse)' }}>
              {booking.package?.hotel_makkah ?? '-'}
            </p>
          </div>
          <div>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-inverse-muted)', marginBottom: 'var(--space-1)' }}>Hotel Madinah</p>
            <p style={{ fontSize: 'var(--text-body-sm)', color: 'var(--color-text-inverse)' }}>
              {booking.package?.hotel_madinah ?? '-'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// --- State: Sudah Berangkat ---
function DepartedState({ booking }: { booking: Booking & { package: Package } }) {
  return (
    <div
      style={{
        textAlign: 'center',
        padding: 'var(--space-12)',
      }}
    >
      <p
        style={{
          fontFamily: 'var(--font-display)',
          fontStyle: 'italic',
          fontSize: 'var(--text-display-sm)',
          color: 'var(--color-forest-800)',
          marginBottom: 'var(--space-4)',
        }}
      >
        Semoga menjadi haji/umroh yang mabrur
      </p>
      <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-body-sm)' }}>
        Anda sedang dalam perjalanan ibadah bersama {booking.package?.name}
      </p>
    </div>
  );
}

// Shared: Info paket
function InfoCard({ booking }: { booking: Booking & { package: Package } }) {
  return (
    <div className="widget-card">
      <div className="widget-card__header">
        <span className="widget-card__title">Informasi Paket</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', fontSize: 'var(--text-body-sm)' }}>
        {[
          { label: 'Paket', value: booking.package?.name },
          { label: 'Durasi', value: `${booking.package?.duration_days} hari` },
          { label: 'Keberangkatan', value: booking.package?.departure_date ? formatDate(booking.package.departure_date) : '-' },
          { label: 'Kepulangan', value: booking.package?.return_date ? formatDate(booking.package.return_date) : '-' },
        ].map(({ label, value }) => (
          <div key={label} style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--color-text-muted)' }}>{label}</span>
            <span style={{ fontWeight: 'var(--font-weight-medium)', color: 'var(--color-text-primary)' }}>{value ?? '-'}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
