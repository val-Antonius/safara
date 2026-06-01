import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { DocumentCard } from '@/components/dashboard/DocumentCard';
import { formatDateShort } from '@/lib/utils';
import type { Booking, Package, Document } from '@/types';

export const metadata = { title: 'Dokumen Saya' };

export default async function DokumenPage() {
  const supabase = await createClient();
  const { data: { user: authUser } } = await supabase.auth.getUser();
  if (!authUser) redirect('/login');

  const { data: bookingData } = await supabase
    .from('bookings')
    .select('*, package:packages(*), documents(*)')
    .eq('user_id', authUser.id)
    .not('status', 'in', '("completed","cancelled")')
    .order('booked_at', { ascending: false })
    .limit(1)
    .single();

  const booking = bookingData as (Booking & { package: Package; documents: Document[] }) | null;

  if (!booking) {
    return (
      <div>
        <h1 style={{ fontSize: 'var(--text-heading-xl)', fontWeight: 'var(--font-weight-bold)', color: 'var(--color-forest-800)', marginBottom: 'var(--space-2)' }}>
          Dokumen Perjalanan
        </h1>
        <div className="widget-card" style={{ textAlign: 'center', padding: 'var(--space-10)', marginTop: 'var(--space-6)' }}>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-body-sm)' }}>
            Belum ada booking aktif. <Link href="/#paket" style={{ color: 'var(--color-forest-600)' }}>Lihat paket tersedia</Link>.
          </p>
        </div>
      </div>
    );
  }

  const documents = booking.documents ?? [];
  const requiredDocs = ['passport', 'ktp', 'kk', 'foto_3x4', 'vaccine_cert'] as const;
  const verifiedCount = documents.filter((d) => d.status === 'verified').length;
  const totalRequired = requiredDocs.length;

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 'var(--space-6)' }}>
        <h1 style={{ fontSize: 'var(--text-heading-xl)', fontWeight: 'var(--font-weight-bold)', color: 'var(--color-forest-800)', marginBottom: 'var(--space-2)' }}>
          Dokumen Perjalanan
        </h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
          <p style={{ fontSize: 'var(--text-body-sm)', color: 'var(--color-text-muted)' }}>
            {booking.package?.name} · {formatDateShort(booking.package?.departure_date ?? '')}
          </p>
          <StatusBadge status={booking.status} />
        </div>
      </div>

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

      {/* Instruksi */}
      <div
        style={{
          background: 'var(--color-info-bg)',
          border: '1px solid var(--color-info-border)',
          borderRadius: 'var(--radius-lg)',
          padding: 'var(--space-4)',
          marginBottom: 'var(--space-5)',
          fontSize: 'var(--text-body-sm)',
          color: 'var(--color-info-text)',
          lineHeight: 'var(--line-height-relaxed)',
        }}
        role="note"
      >
        <strong>Ketentuan upload:</strong> Format JPG, PNG, atau PDF · Maksimal 5MB per file ·
        Pastikan dokumen terlihat jelas dan tidak terpotong.
      </div>

      {/* Document cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        {requiredDocs.map((docType) => {
          const doc = documents.find((d) => d.doc_type === docType);
          return (
            <DocumentCard
              key={docType}
              docType={docType}
              document={doc}
              isRequired
            />
          );
        })}
      </div>
    </div>
  );
}
