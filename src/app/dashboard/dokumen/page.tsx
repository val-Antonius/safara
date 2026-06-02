import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { StatusBadge } from '@/components/dashboard/StatusBadge';
import { DokumenPageClient } from './page.client';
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

      <DokumenPageClient booking={booking} user={authUser} />
    </div>
  );
}
