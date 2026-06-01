'use client';

import { useState, useCallback, useEffect, useTransition } from 'react';
import { createClient } from '@/lib/supabase/client';
import { formatRupiah, formatDateShort } from '@/lib/utils';
import type { Payment, Booking, User } from '@/types';

interface PaymentWithRelations extends Payment {
  booking: Booking & { user: User };
}

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<PaymentWithRelations[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'pending' | 'verified' | 'all'>('pending');
  const [isPending, startTransition] = useTransition();
  const [selectedPayment, setSelectedPayment] = useState<PaymentWithRelations | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [actionNotes, setActionNotes] = useState('');

  const fetchPayments = useCallback(async () => {
    const supabase = createClient();

    let query = supabase
      .from('payments')
      .select('*, booking:bookings(*, user:users(full_name, email, phone))')
      .order('created_at', { ascending: false });

    if (activeTab !== 'all') {
      query = query.eq('status', activeTab);
    }

    const { data } = await query;
    setPayments((data as PaymentWithRelations[]) ?? []);
    setLoading(false);
  }, [activeTab]);

  useEffect(() => { fetchPayments(); }, [fetchPayments]);

  async function handleVerify(payment: PaymentWithRelations) {
    startTransition(async () => {
      const supabase = createClient();

      // 1. Update payment status → verified
      const { error: payError } = await supabase
        .from('payments')
        .update({
          status: 'verified',
          verified_at: new Date().toISOString(),
        })
        .eq('id', payment.id);

      if (payError) { alert('Gagal verifikasi pembayaran'); return; }

      // 2. Update booking status → dp_paid (jika masih pending_payment)
      if (payment.booking?.status === 'pending_payment') {
        await fetch('/api/booking/status', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            booking_id: payment.booking_id,
            new_status: 'dp_paid',
            changed_by: 'system',
            changed_by_role: 'admin',
            notes: actionNotes || 'Pembayaran DP diverifikasi',
          }),
        });
      }

      setSelectedPayment(null);
      setActionNotes('');
      fetchPayments();
    });
  }

  async function handleReject(payment: PaymentWithRelations) {
    if (!rejectionReason.trim()) {
      alert('Alasan penolakan harus diisi');
      return;
    }

    startTransition(async () => {
      const supabase = createClient();
      const { error } = await supabase
        .from('payments')
        .update({
          status: 'rejected',
          rejection_reason: rejectionReason,
        })
        .eq('id', payment.id);

      if (error) { alert('Gagal menolak pembayaran'); return; }

      setSelectedPayment(null);
      setRejectionReason('');
      fetchPayments();
    });
  }

  const pendingCount = payments.filter((p) => p.status === 'pending').length;

  return (
    <div>
      <div style={{ marginBottom: 'var(--space-6)' }}>
        <h1 style={{ fontSize: 'var(--text-heading-xl)', fontWeight: 'var(--font-weight-bold)', color: 'var(--color-forest-800)', marginBottom: 'var(--space-2)' }}>
          Verifikasi Pembayaran
        </h1>
        {pendingCount > 0 && (
          <p style={{ fontSize: 'var(--text-body-sm)', color: 'var(--color-urgent-text)', fontWeight: 'var(--font-weight-medium)' }}>
            ⚠ {pendingCount} pembayaran menunggu verifikasi
          </p>
        )}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 'var(--space-2)', marginBottom: 'var(--space-5)' }}>
        {([['pending', 'Menunggu Verifikasi'], ['verified', 'Terverifikasi'], ['all', 'Semua']] as const).map(([tab, label]) => (
          <button
            key={tab}
            onClick={() => { setActiveTab(tab); setLoading(true); }}
            id={`payment-tab-${tab}`}
            style={{
              padding: 'var(--space-2) var(--space-4)',
              borderRadius: 'var(--radius-md)',
              fontSize: 'var(--text-body-sm)',
              fontWeight: activeTab === tab ? 'var(--font-weight-semibold)' : 'var(--font-weight-regular)',
              background: activeTab === tab ? 'var(--color-forest-800)' : 'transparent',
              color: activeTab === tab ? 'var(--color-text-inverse)' : 'var(--color-text-muted)',
              border: '1px solid',
              borderColor: activeTab === tab ? 'var(--color-forest-800)' : 'var(--color-border-normal)',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            {label}
            {tab === 'pending' && pendingCount > 0 && (
              <span
                style={{
                  marginLeft: 'var(--space-2)',
                  background: 'var(--color-gold-500)',
                  color: 'var(--color-forest-800)',
                  fontSize: '0.625rem',
                  fontWeight: 'var(--font-weight-bold)',
                  borderRadius: 'var(--radius-pill)',
                  padding: '0.1rem 0.4rem',
                }}
              >
                {pendingCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Payment table */}
      <div className="widget-card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 'var(--space-8)', textAlign: 'center' }}>
            <div className="skeleton" style={{ height: '200px' }} />
          </div>
        ) : (
          <div className="data-table-wrapper" style={{ border: 'none', borderRadius: 0 }}>
            <table className="data-table" aria-label="Daftar pembayaran">
              <thead>
                <tr>
                  <th>Jemaah</th>
                  <th>Booking</th>
                  <th>Jenis</th>
                  <th>Jumlah</th>
                  <th>Tanggal</th>
                  <th>Bukti</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {payments.length === 0 ? (
                  <tr>
                    <td colSpan={8} style={{ textAlign: 'center', padding: 'var(--space-8)', color: 'var(--color-text-muted)' }}>
                      Tidak ada data pembayaran
                    </td>
                  </tr>
                ) : (
                  payments.map((payment) => (
                    <tr key={payment.id}>
                      <td>
                        <p style={{ fontWeight: 'var(--font-weight-medium)' }}>{payment.booking?.user?.full_name ?? '-'}</p>
                        <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>{payment.booking?.user?.email ?? '-'}</p>
                      </td>
                      <td>
                        <span style={{ fontFamily: 'monospace', fontSize: 'var(--text-caption)', color: 'var(--color-forest-700)' }}>
                          {payment.booking?.booking_code ?? '-'}
                        </span>
                      </td>
                      <td>{payment.payment_type === 'dp' ? 'Down Payment' : payment.payment_type === 'pelunasan' ? 'Pelunasan' : 'Full'}</td>
                      <td style={{ fontWeight: 'var(--font-weight-semibold)', color: 'var(--color-forest-700)' }}>
                        {formatRupiah(payment.amount)}
                      </td>
                      <td style={{ color: 'var(--color-text-muted)' }}>{formatDateShort(payment.created_at)}</td>
                      <td>
                        {payment.proof_url ? (
                          <a href={payment.proof_url} target="_blank" rel="noopener noreferrer" className="btn btn--dashboard-outline btn--sm">
                            Lihat
                          </a>
                        ) : <span style={{ color: 'var(--color-text-disabled)' }}>-</span>}
                      </td>
                      <td>
                        <span className={`badge ${payment.status === 'verified' ? 'badge--success' : payment.status === 'rejected' ? 'badge--urgent' : 'badge--warning'}`}>
                          {payment.status === 'verified' ? 'Verified' : payment.status === 'rejected' ? 'Ditolak' : 'Pending'}
                        </span>
                      </td>
                      <td>
                        {payment.status === 'pending' && (
                          <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                            <button
                              onClick={() => setSelectedPayment(payment)}
                              className="btn btn--dashboard-primary btn--sm"
                              id={`verify-payment-${payment.id}`}
                              disabled={isPending}
                            >
                              Verifikasi
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Verification modal */}
      {selectedPayment && (
        <div className="modal-overlay" role="dialog" aria-labelledby="verify-modal-title" aria-modal="true">
          <div className="modal">
            <div className="modal__header">
              <h2 className="modal__title" id="verify-modal-title">Verifikasi Pembayaran</h2>
              <button
                onClick={() => { setSelectedPayment(null); setRejectionReason(''); setActionNotes(''); }}
                className="modal__close"
                aria-label="Tutup"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>

            <div style={{ fontSize: 'var(--text-body-sm)', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              <div style={{ background: 'var(--color-forest-50)', padding: 'var(--space-4)', borderRadius: 'var(--radius-md)' }}>
                <p style={{ color: 'var(--color-text-muted)', marginBottom: 'var(--space-1)' }}>Jemaah</p>
                <p style={{ fontWeight: 'var(--font-weight-semibold)', color: 'var(--color-forest-800)' }}>
                  {selectedPayment.booking?.user?.full_name}
                </p>
                <p style={{ color: 'var(--color-text-muted)', marginTop: 'var(--space-2)' }}>Jumlah</p>
                <p style={{ fontWeight: 'var(--font-weight-bold)', fontSize: 'var(--text-heading-md)', color: 'var(--color-forest-800)' }}>
                  {formatRupiah(selectedPayment.amount)}
                </p>
              </div>

              {selectedPayment.proof_url && (
                <a href={selectedPayment.proof_url} target="_blank" rel="noopener noreferrer" className="btn btn--dashboard-outline" style={{ justifyContent: 'center' }}>
                  Lihat Bukti Transfer
                </a>
              )}

              <div className="form-group">
                <label className="input-label" htmlFor="action-notes">Catatan (opsional)</label>
                <input
                  id="action-notes"
                  type="text"
                  className="input"
                  value={actionNotes}
                  onChange={(e) => setActionNotes(e.target.value)}
                  placeholder="Catatan verifikasi..."
                />
              </div>

              <div className="form-group">
                <label className="input-label" htmlFor="rejection-reason">Alasan Penolakan (jika ditolak)</label>
                <input
                  id="rejection-reason"
                  type="text"
                  className="input"
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Contoh: Bukti tidak jelas, jumlah tidak sesuai..."
                />
              </div>
            </div>

            <div className="modal__footer">
              <button
                onClick={() => handleReject(selectedPayment)}
                disabled={isPending}
                className="btn btn--danger"
                id="confirm-reject-payment"
              >
                Tolak
              </button>
              <button
                onClick={() => handleVerify(selectedPayment)}
                disabled={isPending}
                className="btn btn--dashboard-primary"
                id="confirm-verify-payment"
              >
                {isPending ? 'Memproses...' : 'Verifikasi & Update Status'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
