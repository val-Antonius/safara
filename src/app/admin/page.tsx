import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { KPICard } from '@/components/dashboard/KPICard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { formatRupiah, formatDateShort } from '@/lib/utils';
import type { Booking, Package, User } from '@/types';

export const metadata = { title: 'Admin Dashboard' };

export default async function AdminPage() {
  const supabase = await createClient();
  const { data: { user: authUser } } = await supabase.auth.getUser();
  if (!authUser) redirect('/login');

  // Parallel data fetching
  const [
    { count: totalBookings },
    { count: pendingPayments },
    { count: pendingDocs },
    { data: recentBookings },
    { data: revenueData },
  ] = await Promise.all([
    supabase.from('bookings').select('*', { count: 'exact', head: true }),
    supabase.from('bookings').select('*', { count: 'exact', head: true }).eq('status', 'pending_payment'),
    supabase.from('documents').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase
      .from('bookings')
      .select('*, user:users(full_name, email), package:packages(name, departure_date)')
      .order('booked_at', { ascending: false })
      .limit(10),
    supabase.from('payments').select('amount').eq('status', 'verified'),
  ]);

  const totalRevenue = (revenueData ?? []).reduce((sum, p) => sum + (p.amount ?? 0), 0);

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 'var(--space-6)' }}>
        <h1 style={{ fontSize: 'var(--text-heading-xl)', fontWeight: 'var(--font-weight-bold)', color: 'var(--color-forest-800)', marginBottom: 'var(--space-2)' }}>
          Dashboard Admin
        </h1>
        <p style={{ fontSize: 'var(--text-body-sm)', color: 'var(--color-text-muted)' }}>
          Selamat datang! Berikut ringkasan operasional Safara hari ini.
        </p>
      </div>

      {/* KPI Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
          gap: 'var(--space-4)',
          marginBottom: 'var(--space-6)',
        }}
      >
        <KPICard
          id="kpi-total-booking"
          label="Total Booking"
          value={totalBookings ?? 0}
          subLabel="Semua waktu"
          variant="info"
          icon={
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
            </svg>
          }
        />
        <KPICard
          id="kpi-pending-payment"
          label="Menunggu Pembayaran"
          value={pendingPayments ?? 0}
          subLabel="Perlu tindakan"
          variant="warning"
          icon={
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/>
            </svg>
          }
        />
        <KPICard
          id="kpi-pending-docs"
          label="Dokumen Pending"
          value={pendingDocs ?? 0}
          subLabel="Perlu diverifikasi"
          variant="urgent"
          icon={
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            </svg>
          }
        />
        <KPICard
          id="kpi-revenue"
          label="Total Penerimaan"
          value={formatRupiah(totalRevenue)}
          subLabel="Pembayaran terverifikasi"
          variant="success"
          icon={
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
            </svg>
          }
        />
      </div>

      {/* Tabel booking terbaru */}
      <div className="widget-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="widget-card__header" style={{ padding: 'var(--space-4) var(--space-5) 0 var(--space-5)' }}>
          <span className="widget-card__title">Booking Terbaru</span>
          <Link
            href="/admin/bookings"
            className="btn btn--dashboard-outline btn--sm"
            id="admin-goto-all-bookings"
          >
            Lihat Semua
          </Link>
        </div>

        <div className="data-table-wrapper" style={{ border: 'none', borderRadius: 0 }}>
          <table className="data-table" aria-label="Booking terbaru">
            <thead>
              <tr>
                <th>Kode</th>
                <th>Jemaah</th>
                <th>Paket</th>
                <th>Keberangkatan</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {(recentBookings ?? []).map((booking: Booking & { user: User; package: Package }) => (
                <tr key={booking.id}>
                  <td>
                    <span style={{ fontFamily: 'monospace', fontWeight: 'var(--font-weight-medium)', color: 'var(--color-forest-700)' }}>
                      {booking.booking_code}
                    </span>
                  </td>
                  <td>
                    <p style={{ fontWeight: 'var(--font-weight-medium)', color: 'var(--color-text-primary)' }}>
                      {booking.user?.full_name ?? '-'}
                    </p>
                    <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                      {booking.user?.email ?? '-'}
                    </p>
                  </td>
                  <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {booking.package?.name ?? '-'}
                  </td>
                  <td style={{ color: 'var(--color-text-muted)' }}>
                    {booking.package?.departure_date ? formatDateShort(booking.package.departure_date) : '-'}
                  </td>
                  <td>
                    <StatusBadge status={booking.status} />
                  </td>
                  <td>
                    <Link
                      href={`/admin/bookings/${booking.id}`}
                      className="btn btn--dashboard-outline btn--sm"
                      id={`admin-booking-detail-${booking.id}`}
                    >
                      Detail
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
