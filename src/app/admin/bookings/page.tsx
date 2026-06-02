import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { formatRupiah, formatDateShort } from '@/lib/utils';
import type { Booking, Package, User, BookingStatus } from '@/types';

export const metadata = { title: 'Pengelolaan Jemaah' };

interface BookingWithRelations extends Booking {
  user: User;
  package: Package;
}

const STATUS_FILTERS: { value: BookingStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'Semua' },
  { value: 'pending_payment', label: 'Menunggu Bayar' },
  { value: 'dp_paid', label: 'DP Terbayar' },
  { value: 'docs_pending', label: 'Dok Pending' },
  { value: 'docs_in_review', label: 'Review Dok' },
  { value: 'docs_verified', label: 'Dok Verified' },
  { value: 'siskopatuh_processing', label: 'SISKOPATUH' },
  { value: 'ready_to_depart', label: 'Siap Berangkat' },
];

export default async function AdminBookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; page?: string }>;
}) {
  const supabase = await createClient();
  const { data: { user: authUser } } = await supabase.auth.getUser();
  if (!authUser) redirect('/login');

  const params = await searchParams;
  const statusFilter = params.status ?? 'all';
  const page = Number(params.page ?? 1);
  const perPage = 20;
  const offset = (page - 1) * perPage;

  // Build query
  let query = supabase
    .from('bookings')
    .select('*, user:users(full_name, email, phone), package:packages(name, departure_date, type)', { count: 'exact' })
    .order('booked_at', { ascending: false })
    .range(offset, offset + perPage - 1);

  if (statusFilter !== 'all') {
    query = query.eq('status', statusFilter as BookingStatus);
  }

  const { data: bookings, count } = await query;
  const totalPages = Math.ceil((count ?? 0) / perPage);

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--space-6)' }}>
        <div>
          <h1 style={{ fontSize: 'var(--text-heading-xl)', fontWeight: 'var(--font-weight-bold)', color: 'var(--color-forest-800)', marginBottom: 'var(--space-2)' }}>
            Pengelolaan Jemaah
          </h1>
          <p style={{ fontSize: 'var(--text-body-sm)', color: 'var(--color-text-muted)' }}>
            Total {count ?? 0} booking
          </p>
        </div>
      </div>

      {/* Filter tabs */}
      <div
        className="filter-tabs"
        style={{
          display: 'flex',
          gap: 'var(--space-2)',
          overflowX: 'auto',
          flexWrap: 'nowrap',
          marginBottom: 'var(--space-5)',
          padding: 'var(--space-1)',
          background: 'var(--color-ivory-soft)',
          borderRadius: 'var(--radius-lg)',
          width: '100%',
          WebkitOverflowScrolling: 'touch',
        }}
        role="tablist"
        aria-label="Filter status booking"
      >
        {STATUS_FILTERS.map((filter) => {
          const isActive = statusFilter === filter.value;
          return (
            <Link
              key={filter.value}
              href={`/admin/bookings?status=${filter.value}`}
              role="tab"
              aria-selected={isActive}
              id={`filter-tab-${filter.value}`}
              style={{
                padding: 'var(--space-2) var(--space-3)',
                borderRadius: 'var(--radius-md)',
                fontSize: 'var(--text-xs)',
                fontWeight: 'var(--font-weight-medium)',
                background: isActive ? 'var(--color-forest-800)' : 'transparent',
                color: isActive ? 'var(--color-text-inverse)' : 'var(--color-text-muted)',
                transition: 'all 0.15s ease',
                textDecoration: 'none',
                whiteSpace: 'nowrap',
              }}
            >
              {filter.label}
            </Link>
          );
        })}
      </div>

      {/* Table */}
      <div className="widget-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="data-table-wrapper" style={{ border: 'none', borderRadius: 0 }}>
          <table className="data-table" aria-label="Daftar booking">
            <thead>
              <tr>
                <th>Kode Booking</th>
                <th>Jemaah</th>
                <th>Paket</th>
                <th>Keberangkatan</th>
                <th>Total</th>
                <th>Status</th>
                <th>Tanggal Booking</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {!bookings || bookings.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: 'var(--space-10)', color: 'var(--color-text-muted)' }}>
                    Tidak ada booking dengan filter ini
                  </td>
                </tr>
              ) : (
                (bookings as BookingWithRelations[]).map((booking) => (
                  <tr key={booking.id}>
                    <td>
                      <span style={{ fontFamily: 'monospace', fontWeight: 'var(--font-weight-semibold)', color: 'var(--color-forest-700)', fontSize: 'var(--text-caption)' }}>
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
                    <td style={{ maxWidth: '180px' }}>
                      <p style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 'var(--text-body-sm)' }}>
                        {booking.package?.name ?? '-'}
                      </p>
                      <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                        {booking.package?.type === 'umroh' ? 'Umroh' : 'Haji Khusus'}
                      </p>
                    </td>
                    <td style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-body-sm)' }}>
                      {booking.package?.departure_date ? formatDateShort(booking.package.departure_date) : '-'}
                    </td>
                    <td style={{ fontWeight: 'var(--font-weight-medium)', fontSize: 'var(--text-body-sm)' }}>
                      {formatRupiah(booking.total_price)}
                    </td>
                    <td>
                      <StatusBadge status={booking.status} />
                    </td>
                    <td style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-body-sm)' }}>
                      {formatDateShort(booking.booked_at)}
                    </td>
                    <td>
                      <Link
                        href={`/admin/bookings/${booking.id}`}
                        className="btn btn--dashboard-outline btn--sm"
                        id={`admin-booking-${booking.id}`}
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

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 'var(--space-2)', padding: 'var(--space-4)', borderTop: '1px solid var(--color-border-light)' }}>
            {page > 1 && (
              <Link href={`/admin/bookings?status=${statusFilter}&page=${page - 1}`} className="btn btn--dashboard-outline btn--sm">
                ← Sebelumnya
              </Link>
            )}
            <span style={{ fontSize: 'var(--text-body-sm)', color: 'var(--color-text-muted)' }}>
              Halaman {page} dari {totalPages}
            </span>
            {page < totalPages && (
              <Link href={`/admin/bookings?status=${statusFilter}&page=${page + 1}`} className="btn btn--dashboard-outline btn--sm">
                Selanjutnya →
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
