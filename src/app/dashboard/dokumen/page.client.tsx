'use client';

import { useState } from 'react';
import { DocumentCard } from '@/components/dashboard/DocumentCard';
import type { Booking, Package, Document, DocType } from '@/types';

interface DokumenPageClientProps {
  booking: Booking & { package: Package; documents: Document[] };
  user: { id: string };
}

export function DokumenPageClient({ booking, user }: DokumenPageClientProps) {
  const [documents, setDocuments] = useState<Document[]>(booking.documents ?? []);
  const [isUploading, setIsUploading] = useState<Record<string, boolean>>({});
  const [uploadError, setUploadError] = useState<string | null>(null);

  const requiredDocs = ['passport', 'ktp', 'kk', 'foto_3x4', 'vaccine_cert'] as const;
  const verifiedCount = documents.filter((d) => d.status === 'verified').length;
  const totalRequired = requiredDocs.length;

  async function handleUpload(docType: DocType, file: File) {
    setIsUploading((prev) => ({ ...prev, [docType]: true }));
    setUploadError(null);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('booking_id', booking.id);
    formData.append('doc_type', docType);
    formData.append('user_id', user.id);

    try {
      const res = await fetch('/api/documents/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();

      if (res.ok) {
        // Refetch or update documents locally
        const updatedDoc: Document = {
          id: data.id || Math.random().toString(),
          booking_id: booking.id,
          user_id: user.id,
          doc_type: docType,
          file_url: data.file_url,
          file_name: file.name,
          file_size: file.size,
          status: 'pending',
          admin_notes: null,
          uploaded_at: new Date().toISOString(),
          verified_at: null,
          verified_by: null,
        };

        setDocuments((prev) => {
          const filtered = prev.filter((d) => d.doc_type !== docType);
          return [...filtered, updatedDoc];
        });
      } else {
        setUploadError(data.error || 'Gagal mengupload dokumen.');
      }
    } catch (err) {
      console.error('Error uploading file:', err);
      setUploadError('Terjadi kesalahan koneksi saat mengupload file.');
    } finally {
      setIsUploading((prev) => ({ ...prev, [docType]: false }));
    }
  }

  return (
    <div>
      {/* Progress */}
      <div className="widget-card" style={{ marginBottom: 'var(--space-5)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-3)' }}>
          <span style={{ fontSize: 'var(--text-body-sm)', fontWeight: 'var(--font-weight-medium)', color: 'var(--color-text-secondary)' }}>
            Progress Dokumen
          </span>
          <span style={{ fontSize: 'var(--text-body-sm)', fontWeight: 'var(--font-weight-bold)', color: 'var(--color-forest-700)' }}>
            {verifiedCount} / {totalRequired} terverifikasi
          </span>
        </div>
        <div style={{ height: '6px', background: 'var(--color-border-light)', borderRadius: 'var(--radius-pill)', overflow: 'hidden' }}>
          <div
            style={{
              height: '100%',
              width: `${(verifiedCount / totalRequired) * 100}%`,
              background: verifiedCount === totalRequired ? 'var(--color-success-icon)' : 'var(--color-forest-500)',
              borderRadius: 'var(--radius-pill)',
              transition: 'width 0.5s ease',
            }}
            role="progressbar"
            aria-valuenow={verifiedCount}
            aria-valuemin={0}
            aria-valuemax={totalRequired}
            aria-label={`${verifiedCount} dari ${totalRequired} dokumen terverifikasi`}
          />
        </div>
      </div>

      {uploadError && (
        <div
          style={{
            background: 'var(--color-urgent-bg)',
            border: '1px solid var(--color-urgent-border)',
            borderRadius: 'var(--radius-lg)',
            padding: 'var(--space-3) var(--space-4)',
            marginBottom: 'var(--space-5)',
            color: 'var(--color-urgent-text)',
            fontSize: 'var(--text-body-sm)',
          }}
        >
          {uploadError}
        </div>
      )}

      {/* Document cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        {requiredDocs.map((docType) => {
          const doc = documents.find((d) => d.doc_type === docType);
          return (
            <div key={docType} style={{ position: 'relative' }}>
              <DocumentCard
                docType={docType}
                document={doc}
                isRequired
                onUpload={handleUpload}
              />
              {isUploading[docType] && (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'rgba(255, 255, 255, 0.7)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: 'var(--radius-lg)',
                    zIndex: 10,
                  }}
                >
                  <p style={{ color: 'var(--color-forest-800)', fontWeight: 'bold', fontSize: 'var(--text-body-sm)' }}>
                    Mengupload...
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
