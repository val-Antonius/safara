import type { Document, DocType } from '@/types';
import { formatFileSize, formatDateShort } from '@/lib/utils';

const DOC_TYPE_LABELS: Record<DocType, string> = {
  passport:     'Paspor',
  ktp:          'KTP',
  kk:           'Kartu Keluarga',
  vaccine_cert: 'Sertifikat Vaksin',
  foto_3x4:     'Foto 3×4',
  other:        'Dokumen Lain',
};

interface DocumentCardProps {
  docType: DocType;
  document?: Document;
  onUpload?: (docType: DocType, file: File) => Promise<void>;
  isRequired?: boolean;
}

/**
 * DocumentCard — Sesuai DesignRules.md §9.8
 * - border-left 3px dengan warna status
 * - verified: success green
 * - revision: urgent + admin notes
 * - pending: dashed border, ivory background
 */
export function DocumentCard({ docType, document, onUpload, isRequired = true }: DocumentCardProps) {
  const status = document?.status ?? 'not_uploaded';
  const label = DOC_TYPE_LABELS[docType];

  const statusConfig = {
    verified: {
      cardClass: 'document-card document-card--verified',
      iconColor: 'var(--color-success-icon)',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polyline points="20 6 9 17 4 12"/>
        </svg>
      ),
      statusLabel: 'Terverifikasi',
      badgeClass: 'badge badge--success',
    },
    pending: {
      cardClass: 'document-card document-card--pending',
      iconColor: 'var(--color-text-disabled)',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
        </svg>
      ),
      statusLabel: 'Menunggu Verifikasi',
      badgeClass: 'badge badge--warning',
    },
    revision_needed: {
      cardClass: 'document-card document-card--revision',
      iconColor: 'var(--color-urgent-icon)',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
        </svg>
      ),
      statusLabel: 'Perlu Revisi',
      badgeClass: 'badge badge--urgent',
    },
    not_uploaded: {
      cardClass: 'document-card document-card--pending',
      iconColor: 'var(--color-text-disabled)',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
        </svg>
      ),
      statusLabel: 'Belum Upload',
      badgeClass: 'badge badge--neutral',
    },
  };

  const config = statusConfig[status as keyof typeof statusConfig] ?? statusConfig.not_uploaded;

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file && onUpload) {
      onUpload(docType, file);
    }
  }

  const canUpload = (status === 'not_uploaded' || status === 'revision_needed') && !!onUpload;

  return (
    <div
      className={config.cardClass}
      role="region"
      aria-label={`Dokumen ${label}`}
      id={`doc-card-${docType}`}
    >
      <div className="document-card__header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
          <span style={{ color: config.iconColor }}>{config.icon}</span>
          <div>
            <p className="document-card__title">
              {label}
              {isRequired && (
                <span
                  aria-label="wajib"
                  style={{ color: 'var(--color-urgent-text)', marginLeft: 'var(--space-1)', fontSize: 'var(--text-xs)' }}
                >
                  *
                </span>
              )}
            </p>
            {document && (
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                {document.file_name} · {formatFileSize(document.file_size)}
              </p>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 'var(--space-1)', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
            <span className={config.badgeClass}>{config.statusLabel}</span>

            {canUpload && (
              <label
                htmlFor={`upload-${docType}`}
                className="btn btn--dashboard-outline btn--sm"
                style={{ cursor: 'pointer' }}
                title="Upload dokumen"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
                </svg>
                Upload
                <input
                  id={`upload-${docType}`}
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf"
                  onChange={handleFileChange}
                  style={{ display: 'none' }}
                  aria-label={`Upload ${label}`}
                />
              </label>
            )}

            {document?.file_url && status === 'verified' && (
              <a
                href={document.file_url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--dashboard-outline btn--sm"
                aria-label={`Lihat ${label}`}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0 }}>
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
                </svg>
                Lihat
              </a>
            )}
          </div>
          {status === 'verified' && document?.verified_at && (
            <span
              style={{
                fontSize: 'var(--text-xs)',
                color: 'var(--color-success-icon)',
                marginTop: '2px',
              }}
            >
              Diverifikasi {formatDateShort(document.verified_at)}
            </span>
          )}
        </div>
      </div>

      {/* Admin notes jika revision_needed */}
      {status === 'revision_needed' && document?.admin_notes && (
        <p className="document-card__note" role="alert">
          ⚠ Catatan admin: {document.admin_notes}
        </p>
      )}
    </div>
  );
}
