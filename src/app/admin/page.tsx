import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { KPICard } from '@/components/dashboard/KPICard';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { formatDateShort } from '@/lib/utils';
import type { Booking, Package, User } from '@/types';

export const metadata = { title: 'Dashboard Admin' };

export default async function AdminPage() {
  const supabase = await createClient();
  const { data: { user: authUser } } = await supabase.auth.getUser();
  if (!authUser) redirect('/login');

  const today = new Date().toISOString().split('T')[0];
  const endDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  // Parallel data fetching for KPIs, bookings, and seat packages
  const [
    { count: totalPaid },
    { count: incompleteDocs },
    { count: waitingDepart },
    { count: siskopatuhPending },
    { data: recentBookings },
    { data: seatPackages },
  ] = await Promise.all([
    // Sudah Bayar: status bukan pending_payment or cancelled
    supabase.from('bookings').select('*', { count: 'exact', head: true }).not('status', 'in', '("pending_payment","cancelled")'),
    // Berkas Belum Lengkap: status dp_paid, docs_pending, docs_in_review
    supabase.from('bookings').select('*', { count: 'exact', head: true }).in('status', ['dp_paid', 'docs_pending', 'docs_in_review']),
    // Menunggu Berangkat: status ready_to_depart
    supabase.from('bookings').select('*', { count: 'exact', head: true }).eq('status', 'ready_to_depart'),
    // Menunggu Registrasi SISKOPATUH: status docs_verified, siskopatuh_processing
    supabase.from('bookings').select('*', { count: 'exact', head: true }).in('status', ['docs_verified', 'siskopatuh_processing']),
    // Recent bookings
    supabase
      .from('bookings')
      .select('*, user:users(full_name, email), package:packages(name, departure_date)')
      .order('booked_at', { ascending: false })
      .limit(10),
    // Packages departing in the next 14 days
    supabase
      .from('packages')
      .select('id, name, departure_date, quota, booked_count')
      .eq('is_active', true)
      .gte('departure_date', today)
      .lte('departure_date', endDate)
      .order('departure_date', { ascending: true }),
  ]);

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
          id="kpi-sudah-bayar"
          label="Sudah Bayar"
          value={totalPaid ?? 0}
          subLabel="Telah bayar DP / Lunas"
          variant="success"
          icon={
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/>
            </svg>
          }
        />
        <KPICard
          id="kpi-berkas-belum-lengkap"
          label="Berkas Belum Lengkap"
          value={incompleteDocs ?? 0}
          subLabel="Menunggu upload / review"
          variant="warning"
          icon={
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            </svg>
          }
        />
        <KPICard
          id="kpi-menunggu-berangkat"
          label="Menunggu Berangkat"
          value={waitingDepart ?? 0}
          subLabel="Siap untuk diberangkatkan"
          variant="info"
          icon={
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>
            </svg>
          }
        />
        <KPICard
          id="kpi-menunggu-siskopatuh"
          label="Menunggu SISKOPATUH"
          value={siskopatuhPending ?? 0}
          subLabel="Perlu didaftarkan SISKOPATUH"
          variant="urgent"
          icon={
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>
            </svg>
          }
        />
      </div>

      {/* Tabel booking terbaru */}
      <div className="widget-card" style={{ padding: 0, overflow: 'hidden', marginBottom: 'var(--space-6)' }}>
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
              {!recentBookings || recentBookings.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: 'var(--space-10)', color: 'var(--color-text-muted)' }}>
                    Belum ada booking terdaftar
                  </td>
                </tr>
              ) : (
                recentBookings.map((booking: Booking & { user: User; package: Package }) => (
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
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tabel Ketersediaan Kursi Paket (2 Minggu Ke Depan) */}
      <div className="widget-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="widget-card__header" style={{ padding: 'var(--space-4) var(--space-5) 0 var(--space-5)' }}>
          <span className="widget-card__title">Ketersediaan Kursi Paket (2 Minggu Ke Depan)</span>
        </div>

        <div className="data-table-wrapper" style={{ border: 'none', borderRadius: 0 }}>
          <table className="data-table" aria-label="Ketersediaan kursi paket">
            <thead>
              <tr>
                <th>Nama Paket</th>
                <th>Keberangkatan</th>
                <th>Total Kuota</th>
                <th>Seat Terisi</th>
                <th>Sisa Seat</th>
              </tr>
            </thead>
            <tbody>
              {!seatPackages || seatPackages.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: 'var(--space-10)', color: 'var(--color-text-muted)' }}>
                    Tidak ada paket keberangkatan dalam 2 minggu ke depan
                  </td>
                </tr>
              ) : (
                seatPackages.map((pkg) => (
                  <tr key={pkg.id}>
                    <td style={{ fontWeight: 'var(--font-weight-medium)', color: 'var(--color-text-primary)' }}>
                      {pkg.name}
                    </td>
                    <td style={{ color: 'var(--color-text-muted)' }}>
                      {formatDateShort(pkg.departure_date)}
                    </td>
                    <td>{pkg.quota} seat</td>
                    <td>{pkg.booked_count} seat</td>
                    <td>
                      <span style={{
                        fontWeight: 'var(--font-weight-bold)',
                        color: (pkg.quota - pkg.booked_count) <= 5 ? 'var(--color-urgent-text)' : 'var(--color-forest-700)'
                      }}>
                        {pkg.quota - pkg.booked_count} seat
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
