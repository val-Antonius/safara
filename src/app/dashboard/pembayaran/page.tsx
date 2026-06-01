import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { formatRupiah, formatDateShort } from '@/lib/utils';
import type { Booking, Package, Payment } from '@/types';

export const metadata = { title: 'Invoice & Pembayaran' };

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  transfer_bca:     'Transfer BCA',
  transfer_bni:     'Transfer BNI',
  transfer_mandiri: 'Transfer Mandiri',
  transfer_bri:     'Transfer BRI',
  other:            'Metode Lain',
};

export default async function PembayaranPage() {
  const supabase = await createClient();
  const { data: { user: authUser } } = await supabase.auth.getUser();
  if (!authUser) redirect('/login');

  const { data: bookingData } = await supabase
    .from('bookings')
    .select('*, package:packages(*), payments(*)')
    .eq('user_id', authUser.id)
    .order('booked_at', { ascending: false })
    .limit(1)
    .single();

  const booking = bookingData as (Booking & { package: Package; payments: Payment[] }) | null;

  if (!booking) {
    return (
      <div>
        <h1 style={{ fontSize: 'var(--text-heading-xl)', fontWeight: 'var(--font-weight-bold)', color: 'var(--color-forest-800)', marginBottom: 'var(--space-2)' }}>
          Invoice & Pembayaran
        </h1>
        <div className="widget-card" style={{ textAlign: 'center', padding: 'var(--space-10)', marginTop: 'var(--space-6)' }}>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-body-sm)' }}>
            Belum ada riwayat pembayaran.
          </p>
        </div>
      </div>
    );
  }

  const payments = booking.payments ?? [];
  const verifiedPayments = payments.filter((p) => p.status === 'verified');
  const totalPaid = verifiedPayments.reduce((sum, p) => sum + p.amount, 0);

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--space-6)' }}>
        <div>
          <h1 style={{ fontSize: 'var(--text-heading-xl)', fontWeight: 'var(--font-weight-bold)', color: 'var(--color-forest-800)', marginBottom: 'var(--space-2)' }}>
            Invoice & Pembayaran
          </h1>
          <p style={{ fontSize: 'var(--text-body-sm)', color: 'var(--color-text-muted)' }}>
            {booking.booking_code} · {booking.package?.name}
          </p>
        </div>
        <a
          href={`/api/invoice?booking_id=${booking.id}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn--dashboard-outline btn--sm"
          id="pembayaran-download-invoice"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
          Download Invoice
        </a>
      </div>

      {/* Summary card */}
      <div
        className="kpi-card"
        style={{ marginBottom: 'var(--space-5)', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-4)' }}
      >
        <div style={{ borderTop: '3px solid var(--color-forest-500)', paddingTop: 'var(--space-3)' }}>
          <p style={{ fontSize: 'var(--text-label)', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-wide)' }}>Total Paket</p>
          <p style={{ fontSize: 'var(--text-heading-lg)', fontWeight: 'var(--font-weight-bold)', color: 'var(--color-forest-800)', marginTop: 'var(--space-1)' }}>
            {formatRupiah(booking.total_price)}
          </p>
        </div>
        <div style={{ borderTop: '3px solid var(--color-success-icon)', paddingTop: 'var(--space-3)' }}>
          <p style={{ fontSize: 'var(--text-label)', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-wide)' }}>Sudah Dibayar</p>
          <p style={{ fontSize: 'var(--text-heading-lg)', fontWeight: 'var(--font-weight-bold)', color: 'var(--color-success-text)', marginTop: 'var(--space-1)' }}>
            {formatRupiah(totalPaid)}
          </p>
        </div>
        <div style={{ borderTop: '3px solid var(--color-warning-icon)', paddingTop: 'var(--space-3)' }}>
          <p style={{ fontSize: 'var(--text-label)', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-wide)' }}>Sisa Bayar</p>
          <p style={{ fontSize: 'var(--text-heading-lg)', fontWeight: 'var(--font-weight-bold)', color: 'var(--color-warning-text)', marginTop: 'var(--space-1)' }}>
            {formatRupiah(booking.remaining_amount)}
          </p>
        </div>
      </div>

      {/* Riwayat pembayaran */}
      <div className="widget-card">
        <div className="widget-card__header">
          <span className="widget-card__title">Riwayat Pembayaran</span>
        </div>

        {payments.length === 0 ? (
          <p style={{ fontSize: 'var(--text-body-sm)', color: 'var(--color-text-muted)', textAlign: 'center', padding: 'var(--space-6)' }}>
            Belum ada riwayat pembayaran.
          </p>
        ) : (
          <div className="data-table-wrapper" style={{ border: 'none', borderRadius: 0 }}>
            <table className="data-table" aria-label="Riwayat pembayaran">
              <thead>
                <tr>
                  <th>Tanggal</th>
                  <th>Jenis</th>
                  <th>Metode</th>
                  <th>Jumlah</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => (
                  <tr key={payment.id}>
                    <td style={{ color: 'var(--color-text-muted)' }}>
                      {formatDateShort(payment.created_at)}
                    </td>
                    <td style={{ fontWeight: 'var(--font-weight-medium)' }}>
                      {payment.payment_type === 'dp' ? 'Down Payment' : payment.payment_type === 'pelunasan' ? 'Pelunasan' : 'Pembayaran Penuh'}
                    </td>
                    <td>
                      {payment.payment_method ? PAYMENT_METHOD_LABELS[payment.payment_method] ?? payment.payment_method : '-'}
                    </td>
                    <td style={{ fontWeight: 'var(--font-weight-semibold)', color: 'var(--color-forest-700)' }}>
                      {formatRupiah(payment.amount)}
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          payment.status === 'verified' ? 'badge--success' :
                          payment.status === 'rejected' ? 'badge--urgent' :
                          'badge--warning'
                        }`}
                      >
                        {payment.status === 'verified' ? 'Terverifikasi' : payment.status === 'rejected' ? 'Ditolak' : 'Menunggu'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
