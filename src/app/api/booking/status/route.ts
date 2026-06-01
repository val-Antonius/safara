/**
 * PATCH /api/booking/status
 * Mengubah status booking — HARUS melalui API ini (bukan direct update)
 * Sesuai SystemRules.md §4: Semua status change via API + log ke jamaah_status_log
 *
 * Body: { booking_id, new_status, changed_by, changed_by_role, notes? }
 */
import { NextRequest, NextResponse } from 'next/server';
import { createServiceClientSync } from '@/lib/supabase/server';
import type { BookingStatus } from '@/types';

// Valid status transitions (SystemRules.md §3)
const VALID_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  pending_payment:      ['dp_paid', 'docs_pending', 'cancelled'],
  dp_paid:              ['docs_pending', 'cancelled'],
  docs_pending:         ['docs_in_review', 'cancelled'],
  docs_in_review:       ['docs_verified', 'docs_pending', 'cancelled'],
  docs_verified:        ['siskopatuh_processing', 'cancelled'],
  siskopatuh_processing:['siskopatuh_registered', 'docs_pending', 'cancelled'],
  siskopatuh_registered:['ready_to_depart', 'cancelled'],
  ready_to_depart:      ['departed', 'cancelled'],
  departed:             ['completed'],
  completed:            [],
  cancelled:            [],
};

const NOTIFICATION_MAP: Partial<Record<BookingStatus, { type: string; title: string; body: (pkg: string) => string }>> = {
  dp_paid: {
    type: 'payment_verified',
    title: 'Pembayaran DP Terverifikasi! ✓',
    body: (pkg) => `Pembayaran DP untuk paket ${pkg} telah kami verifikasi. Langkah selanjutnya: upload dokumen perjalanan.`,
  },
  docs_verified: {
    type: 'document_verified',
    title: 'Semua Dokumen Terverifikasi! ✓',
    body: (pkg) => `Dokumen perjalanan Anda untuk ${pkg} telah diverifikasi. Tim Safara akan segera memproses ke SISKOPATUH.`,
  },
  siskopatuh_registered: {
    type: 'status_update',
    title: 'Terdaftar di SISKOPATUH ✓',
    body: (pkg) => `Data Anda untuk paket ${pkg} telah berhasil terdaftar di sistem SISKOPATUH Kemenag RI.`,
  },
  ready_to_depart: {
    type: 'departure_reminder',
    title: 'Siap Berangkat! ✈',
    body: (pkg) => `Semua persiapan untuk ${pkg} telah selesai. Anda siap berangkat! Pantau info keberangkatan di dashboard.`,
  },
  docs_pending: {
    type: 'document_revision',
    title: 'Dokumen Perlu Dilengkapi',
    body: (pkg) => `Ada dokumen untuk ${pkg} yang perlu dilengkapi atau diperbaiki. Silakan cek halaman Dokumen.`,
  },
};

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { booking_id, new_status, changed_by, changed_by_role, notes } = body;

    if (!booking_id || !new_status || !changed_by || !changed_by_role) {
      return NextResponse.json(
        { error: 'booking_id, new_status, changed_by, changed_by_role diperlukan' },
        { status: 400 }
      );
    }

    const supabase = createServiceClientSync();

    // 1. Ambil current booking
    const { data: booking, error: bookingError } = await supabase
      .from('bookings')
      .select('*, package:packages(name)')
      .eq('id', booking_id)
      .single();

    if (bookingError || !booking) {
      return NextResponse.json({ error: 'Booking tidak ditemukan' }, { status: 404 });
    }

    const currentStatus = booking.status as BookingStatus;
    const targetStatus = new_status as BookingStatus;

    // 2. Validasi transition
    const allowedTransitions = VALID_TRANSITIONS[currentStatus] ?? [];
    if (!allowedTransitions.includes(targetStatus)) {
      return NextResponse.json(
        {
          error: `Transisi dari "${currentStatus}" ke "${targetStatus}" tidak diizinkan`,
          allowed: allowedTransitions,
        },
        { status: 422 }
      );
    }

    // 3. Update status booking
    const updatePayload: Record<string, unknown> = { status: targetStatus };
    if (targetStatus === 'departed') updatePayload.confirmed_at = new Date().toISOString();
    if (targetStatus === 'cancelled') updatePayload.cancelled_at = new Date().toISOString();

    const { error: updateError } = await supabase
      .from('bookings')
      .update(updatePayload)
      .eq('id', booking_id);

    if (updateError) {
      console.error('[API/status] Update error:', updateError);
      return NextResponse.json({ error: 'Gagal update status' }, { status: 500 });
    }

    // 4. Log ke jamaah_status_log (WAJIB sesuai SystemRules.md)
    const { error: logError } = await supabase.from('jamaah_status_log').insert({
      booking_id,
      old_status: currentStatus,
      new_status: targetStatus,
      changed_by,
      changed_by_role,
      notes: notes ?? null,
    });

    if (logError) {
      console.error('[API/status] Log error:', logError);
      // Status sudah berubah — log error tidak menyebabkan rollback,
      // tapi kita perlu tahu ini terjadi
    }

    // 5. Kirim notifikasi ke jemaah jika ada template
    let notifTitle = '';
    let notifBody = '';
    let notifType = '';

    if (targetStatus === 'docs_pending' && currentStatus === 'pending_payment') {
      notifType = 'payment_verified';
      notifTitle = 'Pembayaran Lunas Terverifikasi! ✓';
      notifBody = `Pembayaran penuh untuk paket ${booking.package?.name ?? 'paket Anda'} telah kami verifikasi. Langkah selanjutnya: upload dokumen perjalanan.`;
    } else {
      const notifTemplate = NOTIFICATION_MAP[targetStatus];
      if (notifTemplate) {
        notifType = notifTemplate.type;
        notifTitle = notifTemplate.title;
        notifBody = notifTemplate.body(booking.package?.name ?? 'paket Anda');
      }
    }

    if (notifTitle && notifBody && notifType) {
      await supabase.from('notifications').insert({
        user_id: booking.user_id,
        booking_id,
        type: notifType,
        title: notifTitle,
        body: notifBody,
      });
    }

    return NextResponse.json({
      success: true,
      booking_id,
      old_status: currentStatus,
      new_status: targetStatus,
    });
  } catch (error) {
    console.error('[API/status] Unexpected error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
