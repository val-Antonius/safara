'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { DocumentCard } from '@/components/dashboard/DocumentCard';
import { formatRupiah, formatDate, formatDateShort, getStatusLabel, generateWAUrl } from '@/lib/utils';
import type { Booking, Package, User, Payment, Document, JamaahStatusLog, BookingStatus } from '@/types';

interface BookingDetailProps {
  booking: Booking & {
    user: User;
    package: Package;
    payments: Payment[];
    documents: Document[];
    status_log: JamaahStatusLog[];
  };
  currentUserId: string;
  currentUserRole: string;
}

// Status transitions yang bisa dilakukan admin
const ADMIN_TRANSITIONS: Partial<Record<BookingStatus, { label: string; status: BookingStatus; variant: string }[]>> = {
  pending_payment: [
    { label: 'Verifikasi DP', status: 'dp_paid', variant: 'success' },
    { label: 'Batalkan', status: 'cancelled', variant: 'danger' },
  ],
  dp_paid: [
    { label: 'Minta Dokumen', status: 'docs_pending', variant: 'primary' },
    { label: 'Batalkan', status: 'cancelled', variant: 'danger' },
  ],
  docs_pending: [
    { label: 'Mulai Review Dok', status: 'docs_in_review', variant: 'primary' },
    { label: 'Batalkan', status: 'cancelled', variant: 'danger' },
  ],
  docs_in_review: [
    { label: 'Verifikasi Dokumen', status: 'docs_verified', variant: 'success' },
    { label: 'Minta Revisi', status: 'docs_pending', variant: 'warning' },
  ],
  docs_verified: [
    { label: 'Proses SISKOPATUH', status: 'siskopatuh_processing', variant: 'primary' },
  ],
  siskopatuh_processing: [
    { label: 'SISKOPATUH Terdaftar', status: 'siskopatuh_registered', variant: 'success' },
  ],
  siskopatuh_registered: [
    { label: 'Tandai Siap Berangkat', status: 'ready_to_depart', variant: 'success' },
  ],
  ready_to_depart: [
    { label: 'Tandai Sudah Berangkat', status: 'departed', variant: 'primary' },
  ],
  departed: [
    { label: 'Tandai Selesai', status: 'completed', variant: 'success' },
  ],
};

export function BookingDetailClient({ booking, currentUserId, currentUserRole }: BookingDetailProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [notes, setNotes] = useState('');
  const [activeSection, setActiveSection] = useState<'info' | 'docs' | 'payments' | 'log'>('info');

  let transitions = ADMIN_TRANSITIONS[booking.status] ?? [];

  // Custom transitions jika tipe pembayaran adalah full (pembayaran penuh)
  if (booking.status === 'pending_payment' && booking.payment_type === 'full') {
    transitions = [
      { label: 'Verifikasi Lunas', status: 'docs_pending', variant: 'success' },
      { label: 'Batalkan', status: 'cancelled', variant: 'danger' },
    ];
  }

  async function handleStatusChange(newStatus: BookingStatus) {
    startTransition(async () => {
      const res = await fetch('/api/booking/status', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          booking_id: booking.id,
          new_status: newStatus,
          changed_by: currentUserId,
          changed_by_role: currentUserRole,
          notes: notes || null,
        }),
      });

      if (res.ok) {
        setNotes('');
        router.refresh();
      } else {
        const data = await res.json();
        alert(`Error: ${data.error}`);
      }
    });
  }

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 'var(--space-6)' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-2)' }}>
            <Link
              href="/admin/bookings"
              style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-body-sm)', display: 'flex', alignItems: 'center', gap: 'var(--space-1)' }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 12H5M12 19l-7-7 7-7"/>
              </svg>
              Kembali
            </Link>
            <span style={{ color: 'var(--color-border-normal)' }}>·</span>
            <span style={{ fontFamily: 'monospace', fontWeight: 'var(--font-weight-semibold)', color: 'var(--color-forest-700)', fontSize: 'var(--text-body-sm)' }}>
              {booking.booking_code}
            </span>
          </div>
          <h1 style={{ fontSize: 'var(--text-heading-xl)', fontWeight: 'var(--font-weight-bold)', color: 'var(--color-forest-800)' }}>
            {booking.user?.full_name ?? 'Jemaah'}
          </h1>
          <p style={{ fontSize: 'var(--text-body-sm)', color: 'var(--color-text-muted)', marginTop: 'var(--space-1)' }}>
            {booking.package?.name} · Dipesan {formatDateShort(booking.booked_at)}
          </p>
        </div>
        <StatusBadge status={booking.status} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 'var(--space-5)', alignItems: 'start' }}>

        {/* Main content */}
        <div>
          {/* Section tabs */}
          <div style={{ display: 'flex', gap: 'var(--space-1)', marginBottom: 'var(--space-5)', borderBottom: '1px solid var(--color-border-light)' }}>
            {(['info', 'docs', 'payments', 'log'] as const).map((section) => {
              const labels = { info: 'Info', docs: `Dokumen (${booking.documents?.length ?? 0})`, payments: `Pembayaran (${booking.payments?.length ?? 0})`, log: 'Riwayat' };
              return (
                <button
                  key={section}
                  onClick={() => setActiveSection(section)}
                  id={`booking-tab-${section}`}
                  style={{
                    padding: 'var(--space-3) var(--space-4)',
                    fontSize: 'var(--text-body-sm)',
                    fontWeight: activeSection === section ? 'var(--font-weight-semibold)' : 'var(--font-weight-regular)',
                    color: activeSection === section ? 'var(--color-forest-800)' : 'var(--color-text-muted)',
                    borderBottom: activeSection === section ? '2px solid var(--color-forest-800)' : '2px solid transparent',
                    background: 'none',
                    border: 'none',
                    borderBottomStyle: 'solid',
                    borderBottomWidth: '2px',
                    borderBottomColor: activeSection === section ? 'var(--color-forest-800)' : 'transparent',
                    cursor: 'pointer',
                    marginBottom: '-1px',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {labels[section]}
                </button>
              );
            })}
          </div>

          {/* Info tab */}
          {activeSection === 'info' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              {/* Jemaah info */}
              <div className="widget-card">
                <div className="widget-card__header">
                  <span className="widget-card__title">Data Jemaah</span>
                  <a
                    href={generateWAUrl(booking.package?.name)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn--dashboard-outline btn--sm"
                  >
                    WhatsApp
                  </a>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)', fontSize: 'var(--text-body-sm)' }}>
                  {[
                    { label: 'Nama', value: booking.user?.full_name },
                    { label: 'Email', value: booking.user?.email },
                    { label: 'Telepon', value: booking.user?.phone ?? '-' },
                    { label: 'Role', value: booking.user?.role },
                  ].map(({ label, value }) => (
                    <div key={label}>
                      <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', marginBottom: 'var(--space-1)' }}>{label}</p>
                      <p style={{ fontWeight: 'var(--font-weight-medium)' }}>{value ?? '-'}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Paket info */}
              <div className="widget-card">
                <div className="widget-card__header">
                  <span className="widget-card__title">Informasi Paket</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)', fontSize: 'var(--text-body-sm)' }}>
                  {[
                    { label: 'Nama Paket', value: booking.package?.name },
                    { label: 'Tipe', value: booking.package?.type === 'umroh' ? 'Umroh' : 'Haji Khusus' },
                    { label: 'Keberangkatan', value: booking.package?.departure_date ? formatDate(booking.package.departure_date) : '-' },
                    { label: 'Kepulangan', value: booking.package?.return_date ? formatDate(booking.package.return_date) : '-' },
                    { label: 'Durasi', value: `${booking.package?.duration_days} hari` },
                    { label: 'Maskapai', value: booking.package?.airline ?? '-' },
                    { label: 'Hotel Makkah', value: booking.package?.hotel_makkah ?? '-' },
                    { label: 'Hotel Madinah', value: booking.package?.hotel_madinah ?? '-' },
                  ].map(({ label, value }) => (
                    <div key={label}>
                      <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', marginBottom: 'var(--space-1)' }}>{label}</p>
                      <p style={{ fontWeight: 'var(--font-weight-medium)' }}>{value ?? '-'}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Pembayaran summary */}
              <div className="widget-card">
                <div className="widget-card__header">
                  <span className="widget-card__title">Ringkasan Pembayaran</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 'var(--space-4)' }}>
                  {[
                    { label: 'Total Harga', value: formatRupiah(booking.total_price), color: 'var(--color-text-primary)' },
                    { label: booking.payment_type === 'dp' ? 'Down Payment' : 'Pembayaran Penuh', value: formatRupiah(booking.dp_amount), color: 'var(--color-success-text)' },
                    { label: 'Sisa Bayar', value: formatRupiah(booking.remaining_amount), color: 'var(--color-warning-text)' },
                  ].map(({ label, value, color }) => (
                    <div key={label} style={{ padding: 'var(--space-3)', background: 'var(--color-forest-50)', borderRadius: 'var(--radius-md)' }}>
                      <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', marginBottom: 'var(--space-1)' }}>{label}</p>
                      <p style={{ fontWeight: 'var(--font-weight-bold)', color, fontSize: 'var(--text-heading-sm)' }}>{value}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Docs tab */}
          {activeSection === 'docs' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              {booking.documents?.length === 0 ? (
                <div className="widget-card" style={{ textAlign: 'center', padding: 'var(--space-8)' }}>
                  <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-body-sm)' }}>
                    Belum ada dokumen yang diupload
                  </p>
                </div>
              ) : (
                booking.documents?.map((doc) => (
                  <DocumentCard key={doc.id} docType={doc.doc_type} document={doc} isRequired />
                ))
              )}
            </div>
          )}

          {/* Payments tab */}
          {activeSection === 'payments' && (
            <div className="widget-card" style={{ padding: 0, overflow: 'hidden' }}>
              <div className="data-table-wrapper" style={{ border: 'none', borderRadius: 0 }}>
                <table className="data-table" aria-label="Riwayat pembayaran booking">
                  <thead>
                    <tr>
                      <th>Tanggal</th>
                      <th>Jenis</th>
                      <th>Jumlah</th>
                      <th>Status</th>
                      <th>Bukti</th>
                    </tr>
                  </thead>
                  <tbody>
                    {booking.payments?.length === 0 ? (
                      <tr>
                        <td colSpan={5} style={{ textAlign: 'center', color: 'var(--color-text-muted)', padding: 'var(--space-6)' }}>
                          Belum ada pembayaran
                        </td>
                      </tr>
                    ) : booking.payments?.map((payment) => (
                      <tr key={payment.id}>
                        <td style={{ color: 'var(--color-text-muted)' }}>{formatDateShort(payment.created_at)}</td>
                        <td>{payment.payment_type === 'dp' ? 'Down Payment' : payment.payment_type === 'pelunasan' ? 'Pelunasan' : 'Full'}</td>
                        <td style={{ fontWeight: 'var(--font-weight-semibold)', color: 'var(--color-forest-700)' }}>
                          {formatRupiah(payment.amount)}
                        </td>
                        <td>
                          <span className={`badge ${payment.status === 'verified' ? 'badge--success' : payment.status === 'rejected' ? 'badge--urgent' : 'badge--warning'}`}>
                            {payment.status === 'verified' ? 'Verified' : payment.status === 'rejected' ? 'Ditolak' : 'Pending'}
                          </span>
                        </td>
                        <td>
                          {payment.proof_url ? (
                            <a href={payment.proof_url} target="_blank" rel="noopener noreferrer" className="btn btn--dashboard-outline btn--sm">
                              Lihat
                            </a>
                          ) : '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Log tab */}
          {activeSection === 'log' && (
            <div className="widget-card">
              <div className="timeline">
                {booking.status_log?.length === 0 ? (
                  <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-body-sm)' }}>Belum ada log</p>
                ) : (
                  [...(booking.status_log ?? [])].reverse().map((log, i) => (
                    <div key={log.id} className="timeline__item">
                      <div className={`timeline__dot ${i === 0 ? 'timeline__dot--active' : 'timeline__dot--completed'}`} aria-hidden="true" />
                      <div className="timeline__content">
                        <p className="timeline__label">
                          {log.old_status ? (
                            <>{getStatusLabel(log.old_status)} → <strong>{getStatusLabel(log.new_status)}</strong></>
                          ) : (
                            <strong>Booking Dibuat ({getStatusLabel(log.new_status)})</strong>
                          )}
                        </p>
                        <p className="timeline__meta">
                          {formatDate(log.changed_at)} · oleh {log.changed_by_role}
                          {log.notes && <span style={{ marginLeft: 'var(--space-2)', fontStyle: 'italic' }}>&ldquo;{log.notes}&rdquo;</span>}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar: aksi admin */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', position: 'sticky', top: 'var(--space-6)' }}>

          {/* Status change */}
          {transitions.length > 0 && (
            <div className="widget-card">
              <div className="widget-card__header">
                <span className="widget-card__title">Ubah Status</span>
              </div>

              <div className="form-group" style={{ marginBottom: 'var(--space-4)' }}>
                <label className="input-label" htmlFor="admin-notes">Catatan (opsional)</label>
                <textarea
                  id="admin-notes"
                  className="input textarea"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Catatan perubahan status..."
                  rows={2}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                {transitions.map((t) => (
                  <button
                    key={t.status}
                    onClick={() => handleStatusChange(t.status)}
                    disabled={isPending}
                    id={`status-btn-${t.status}`}
                    className={`btn ${t.variant === 'danger' ? 'btn--danger' : t.variant === 'success' ? 'btn--dashboard-primary' : 'btn--dashboard-outline'}`}
                    style={{ justifyContent: 'center' }}
                  >
                    {isPending ? '...' : t.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quick links */}
          <div className="widget-card">
            <div className="widget-card__header">
              <span className="widget-card__title">Tindakan Cepat</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              <a
                href={`/api/invoice?booking_id=${booking.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--dashboard-outline btn--sm"
                style={{ justifyContent: 'center' }}
                id="admin-download-invoice"
              >
                Download Invoice
              </a>
              <a
                href={generateWAUrl(booking.package?.name)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--dashboard-outline btn--sm"
                style={{ justifyContent: 'center', color: '#25D366' }}
                id="admin-wa-jamaah"
              >
                WhatsApp Jemaah
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
