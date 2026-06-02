'use client';

import { useState, useCallback, useEffect, useTransition, useMemo } from 'react';
import { createClient } from '@/lib/supabase/client';
import { formatDateShort } from '@/lib/utils';
import type { Document, Booking, User, DocType } from '@/types';

interface DocumentWithRelations extends Document {
  booking: Booking & { user: User; package?: { name: string } | null };
}

const DOC_TYPE_LABELS: Record<DocType, string> = {
  passport: 'Paspor',
  ktp: 'KTP',
  kk: 'Kartu Keluarga (KK)',
  vaccine_cert: 'Sertifikat Vaksin',
  foto_3x4: 'Foto 3x4',
  other: 'Lainnya',
};

const REQUIRED_DOCS = ['passport', 'ktp', 'kk', 'foto_3x4', 'vaccine_cert'];

export default function AdminDocumentsPage() {
  const [documents, setDocuments] = useState<DocumentWithRelations[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'pending' | 'revision_needed' | 'verified' | 'all'>('pending');
  const [isPending, startTransition] = useTransition();
  const [selectedDoc, setSelectedDoc] = useState<DocumentWithRelations | null>(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [currentUser, setCurrentUser] = useState<{ id: string } | null>(null);

  const supabase = useMemo(() => createClient(), []);

  // Fetch current user
  useEffect(() => {
    async function getUser() {
      const { data: { user } } = await supabase.auth.getUser();
      setCurrentUser(user);
    }
    getUser();
  }, [supabase]);

  // Fetch documents
  const fetchDocuments = useCallback(async () => {
    let query = supabase
      .from('documents')
      .select('*, booking:bookings(*, user:users(full_name, email, phone), package:packages(name))')
      .order('uploaded_at', { ascending: false });

    if (activeTab !== 'all') {
      query = query.eq('status', activeTab);
    }

    const { data } = await query;
    setDocuments((data as DocumentWithRelations[]) ?? []);
    setLoading(false);
  }, [activeTab, supabase]);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  // Helper to check if file is image
  function isImage(url: string) {
    const cleanUrl = url.split('?')[0].toLowerCase();
    return cleanUrl.endsWith('.png') || cleanUrl.endsWith('.jpg') || cleanUrl.endsWith('.jpeg');
  }

  // Handle Verify Document
  async function handleVerify(doc: DocumentWithRelations) {
    if (!currentUser) {
      alert('Anda harus masuk untuk memverifikasi dokumen.');
      return;
    }

    startTransition(async () => {
      // 1. Update status dokumen ke verified
      const { error: docError } = await supabase
        .from('documents')
        .update({
          status: 'verified',
          admin_notes: adminNotes || null,
          verified_at: new Date().toISOString(),
          verified_by: currentUser.id,
        })
        .eq('id', doc.id);

      if (docError) {
        alert('Gagal memverifikasi dokumen.');
        return;
      }

      // 1.5 Kirim notifikasi ke jemaah bahwa dokumen tertentu diverifikasi
      const docLabel = DOC_TYPE_LABELS[doc.doc_type] || doc.doc_type;
      await supabase.from('notifications').insert({
        user_id: doc.user_id,
        booking_id: doc.booking_id,
        type: 'document_verified',
        title: `Dokumen ${docLabel} Terverifikasi ✓`,
        body: `Dokumen ${docLabel} Anda untuk paket ${doc.booking?.package?.name ?? 'perjalanan'} telah diverifikasi oleh admin.`,
      });

      // 2. Cek dokumen lain dari booking yang sama untuk otomatisasi docs_verified
      const { data: siblingDocs } = await supabase
        .from('documents')
        .select('doc_type, status')
        .eq('booking_id', doc.booking_id);

      const verifiedDocs = siblingDocs ?? [];
      
      // Hitung dokumen wajib yang verified (termasuk yang baru saja kita verifikasi)
      const allRequiredVerified = REQUIRED_DOCS.every((type) => {
        if (type === doc.doc_type) return true;
        return verifiedDocs.some((d) => d.doc_type === type && d.status === 'verified');
      });

      if (allRequiredVerified) {
        let currentBookingStatus = doc.booking?.status;

        // Progress status booking secara bertahap mematuhi transisi API (SystemRules)
        if (currentBookingStatus === 'dp_paid') {
          await fetch('/api/booking/status', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              booking_id: doc.booking_id,
              new_status: 'docs_pending',
              changed_by: currentUser.id,
              changed_by_role: 'admin',
              notes: 'Dokumen diunggah jemaah.',
            }),
          });
          currentBookingStatus = 'docs_pending';
        }

        if (currentBookingStatus === 'docs_pending') {
          await fetch('/api/booking/status', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              booking_id: doc.booking_id,
              new_status: 'docs_in_review',
              changed_by: currentUser.id,
              changed_by_role: 'admin',
              notes: 'Memulai peninjauan dokumen.',
            }),
          });
          currentBookingStatus = 'docs_in_review';
        }

        if (currentBookingStatus === 'docs_in_review') {
          await fetch('/api/booking/status', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              booking_id: doc.booking_id,
              new_status: 'docs_verified',
              changed_by: currentUser.id,
              changed_by_role: 'admin',
              notes: 'Semua dokumen wajib telah lengkap dan diverifikasi.',
            }),
          });
        }
      }

      setSelectedDoc(null);
      setAdminNotes('');
      fetchDocuments();
    });
  }

  // Handle Request Revision (Reject) Document
  async function handleRequestRevision(doc: DocumentWithRelations) {
    if (!adminNotes.trim()) {
      alert('Alasan revisi / catatan harus diisi agar jemaah mengetahui bagian yang perlu diperbaiki.');
      return;
    }

    if (!currentUser) {
      alert('Anda harus masuk untuk meminta revisi.');
      return;
    }

    startTransition(async () => {
      // 1. Update status dokumen ke revision_needed
      const { error: docError } = await supabase
        .from('documents')
        .update({
          status: 'revision_needed',
          admin_notes: adminNotes,
          verified_at: null,
          verified_by: null,
        })
        .eq('id', doc.id);

      if (docError) {
        alert('Gagal memperbarui status dokumen.');
        return;
      }

      // 1.5 Kirim notifikasi ke jemaah bahwa dokumen tertentu perlu direvisi
      const docLabel = DOC_TYPE_LABELS[doc.doc_type] || doc.doc_type;
      await supabase.from('notifications').insert({
        user_id: doc.user_id,
        booking_id: doc.booking_id,
        type: 'document_revision',
        title: `Revisi Dokumen ${docLabel} Diperlukan`,
        body: `Dokumen ${docLabel} Anda memerlukan perbaikan. Alasan: ${adminNotes}`,
      });

      // 2. Kembalikan status booking ke docs_pending (jika sedang in_review / docs_verified)
      const currentBookingStatus = doc.booking?.status;
      if (currentBookingStatus === 'docs_in_review' || currentBookingStatus === 'docs_verified') {
        const docLabel = DOC_TYPE_LABELS[doc.doc_type] || doc.doc_type;
        await fetch('/api/booking/status', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            booking_id: doc.booking_id,
            new_status: 'docs_pending',
            changed_by: currentUser.id,
            changed_by_role: 'admin',
            notes: `Revisi dokumen diperlukan (${docLabel}): ${adminNotes}`,
          }),
        });
      }

      setSelectedDoc(null);
      setAdminNotes('');
      fetchDocuments();
    });
  }

  const pendingCount = documents.filter((d) => d.status === 'pending').length;

  return (
    <div>
      <div style={{ marginBottom: 'var(--space-6)' }}>
        <h1 style={{ fontSize: 'var(--text-heading-xl)', fontWeight: 'var(--font-weight-bold)', color: 'var(--color-forest-800)', marginBottom: 'var(--space-2)' }}>
          Verifikasi Dokumen Jemaah
        </h1>
        {pendingCount > 0 && (
          <p style={{ fontSize: 'var(--text-body-sm)', color: 'var(--color-urgent-text)', fontWeight: 'var(--font-weight-medium)' }}>
            ⚠ Terdapat {pendingCount} dokumen baru menunggu verifikasi
          </p>
        )}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 'var(--space-2)', marginBottom: 'var(--space-5)', overflowX: 'auto', WebkitOverflowScrolling: 'touch', paddingBottom: 'var(--space-2)' }}>
        {([
          ['pending', 'Menunggu Verifikasi'],
          ['revision_needed', 'Perlu Revisi'],
          ['verified', 'Terverifikasi'],
          ['all', 'Semua'],
        ] as const).map(([tab, label]) => (
          <button
            key={tab}
            onClick={() => { setActiveTab(tab); setLoading(true); }}
            id={`doc-tab-${tab}`}
            style={{
              padding: 'var(--space-2) var(--space-4)',
              borderRadius: 'var(--radius-md)',
              fontSize: 'var(--text-body-sm)',
              fontWeight: activeTab === tab ? 'var(--font-weight-semibold)' : 'var(--font-weight-regular)',
              background: activeTab === tab ? 'var(--color-forest-800)' : 'transparent',
              color: activeTab === tab ? 'var(--color-text-inverse)' : 'var(--color-text-muted)',
              borderTop: 'none',
              borderRight: 'none',
              borderLeft: 'none',
              borderBottom: activeTab === tab ? '2px solid var(--color-forest-800)' : '2px solid var(--color-border-normal)',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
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

      {/* Main content table */}
      <div className="widget-card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: 'var(--space-8)', textAlign: 'center' }}>
            <div className="skeleton" style={{ height: '200px' }} />
          </div>
        ) : (
          <div className="data-table-wrapper" style={{ border: 'none', borderRadius: 0 }}>
            <table className="data-table" aria-label="Daftar dokumen jemaah">
              <thead>
                <tr>
                  <th>Jemaah</th>
                  <th>Booking</th>
                  <th>Jenis Dokumen</th>
                  <th>Nama File</th>
                  <th>Ukuran</th>
                  <th>Tanggal Upload</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {documents.length === 0 ? (
                  <tr>
                    <td colSpan={8} style={{ textAlign: 'center', padding: 'var(--space-8)', color: 'var(--color-text-muted)' }}>
                      Tidak ada data dokumen
                    </td>
                  </tr>
                ) : (
                  documents.map((doc) => (
                    <tr key={doc.id}>
                      <td>
                        <p style={{ fontWeight: 'var(--font-weight-medium)' }}>{doc.booking?.user?.full_name ?? '-'}</p>
                        <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>{doc.booking?.user?.email ?? '-'}</p>
                      </td>
                      <td>
                        <span style={{ fontFamily: 'monospace', fontSize: 'var(--text-caption)', color: 'var(--color-forest-700)' }}>
                          {doc.booking?.booking_code ?? '-'}
                        </span>
                      </td>
                      <td style={{ fontWeight: 'var(--font-weight-medium)' }}>
                        {DOC_TYPE_LABELS[doc.doc_type] || doc.doc_type}
                      </td>
                      <td>
                        <a href={doc.file_url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline', color: 'var(--color-forest-600)' }}>
                          {doc.file_name}
                        </a>
                      </td>
                      <td style={{ color: 'var(--color-text-muted)' }}>
                        {(doc.file_size / (1024 * 1024)).toFixed(2)} MB
                      </td>
                      <td style={{ color: 'var(--color-text-muted)' }}>
                        {formatDateShort(doc.uploaded_at)}
                      </td>
                      <td>
                        <span className={`badge ${
                          doc.status === 'verified'
                            ? 'badge--success'
                            : doc.status === 'revision_needed'
                            ? 'badge--urgent'
                            : 'badge--warning'
                        }`}>
                          {doc.status === 'verified'
                            ? 'Terverifikasi'
                            : doc.status === 'revision_needed'
                            ? 'Perlu Revisi'
                            : 'Menunggu Verifikasi'}
                        </span>
                      </td>
                      <td>
                        <button
                          onClick={() => { setSelectedDoc(doc); setAdminNotes(doc.admin_notes || ''); }}
                          className="btn btn--dashboard-outline btn--sm"
                          id={`verify-doc-btn-${doc.id}`}
                        >
                          Tinjau
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Review Modal */}
      {selectedDoc && (
        <div className="modal-overlay" role="dialog" aria-labelledby="review-modal-title" aria-modal="true">
          <div className="modal" style={{ maxWidth: '600px' }}>
            <div className="modal__header">
              <h2 className="modal__title" id="review-modal-title">Tinjau Dokumen Jemaah</h2>
              <button
                onClick={() => { setSelectedDoc(null); setAdminNotes(''); }}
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
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}>
                  <div>
                    <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', marginBottom: 'var(--space-1)' }}>Jemaah</p>
                    <p style={{ fontWeight: 'var(--font-weight-semibold)', color: 'var(--color-forest-800)' }}>
                      {selectedDoc.booking?.user?.full_name}
                    </p>
                  </div>
                  <div>
                    <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', marginBottom: 'var(--space-1)' }}>Tipe Dokumen</p>
                    <p style={{ fontWeight: 'var(--font-weight-bold)', color: 'var(--color-forest-800)' }}>
                      {DOC_TYPE_LABELS[selectedDoc.doc_type] || selectedDoc.doc_type}
                    </p>
                  </div>
                </div>
              </div>

              {/* Pratinjau Dokumen Gambar / File Link */}
              {isImage(selectedDoc.file_url) ? (
                <div style={{
                  border: '1px solid var(--color-border-normal)',
                  borderRadius: 'var(--radius-md)',
                  overflow: 'hidden',
                  background: 'var(--color-ivory-warm)',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  padding: 'var(--space-3)',
                }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={selectedDoc.file_url}
                    alt={`Pratinjau ${DOC_TYPE_LABELS[selectedDoc.doc_type] || selectedDoc.doc_type}`}
                    style={{
                      maxHeight: '300px',
                      maxWidth: '100%',
                      objectFit: 'contain',
                      borderRadius: 'var(--radius-sm)',
                    }}
                  />
                </div>
              ) : (
                <div style={{ padding: 'var(--space-4)', border: '1px dashed var(--color-border-normal)', borderRadius: 'var(--radius-md)', textAlign: 'center', background: 'var(--color-ivory-warm)' }}>
                  <p style={{ color: 'var(--color-text-secondary)', marginBottom: 'var(--space-3)' }}>Format file bukan gambar (.pdf atau lainnya)</p>
                  <a
                    href={selectedDoc.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn--dashboard-outline"
                    style={{ display: 'inline-flex', width: 'auto' }}
                  >
                    Buka File di Tab Baru
                  </a>
                </div>
              )}

              <div className="form-group">
                <label className="input-label" htmlFor="admin-notes">Catatan Admin / Alasan Revisi</label>
                <textarea
                  id="admin-notes"
                  className="input"
                  style={{ minHeight: '80px', resize: 'vertical' }}
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Isi catatan jika memerlukan revisi atau instruksi tambahan..."
                />
              </div>
            </div>

            <div className="modal__footer">
              <button
                onClick={() => handleRequestRevision(selectedDoc)}
                disabled={isPending}
                className="btn btn--danger"
                id="reject-doc-confirm"
              >
                Minta Revisi
              </button>
              <button
                onClick={() => handleVerify(selectedDoc)}
                disabled={isPending}
                className="btn btn--dashboard-primary"
                id="verify-doc-confirm"
              >
                {isPending ? 'Memproses...' : 'Verifikasi Dokumen'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
