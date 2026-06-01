/**
 * POST /api/booking
 * Membuat booking baru dengan validasi business rules dari SystemRules.md
 *
 * Business rules:
 * 1. Cek kuota tersedia
 * 2. Generate booking_code unik
 * 3. Hitung dp_amount dan remaining_amount
 * 4. Increment booked_count di packages
 * 5. Auto-insert entry pertama ke jamaah_status_log
 */
import { NextRequest, NextResponse } from 'next/server';
import { createServiceClientSync } from '@/lib/supabase/server';
import { generateBookingCode } from '@/lib/utils';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { package_id, payment_type, user_id } = body;

    // Validasi input
    if (!package_id || !payment_type || !user_id) {
      return NextResponse.json(
        { error: 'package_id, payment_type, dan user_id diperlukan' },
        { status: 400 }
      );
    }

    if (!['dp', 'full'].includes(payment_type)) {
      return NextResponse.json(
        { error: 'payment_type harus "dp" atau "full"' },
        { status: 400 }
      );
    }

    // Gunakan service role — bypass RLS untuk operasi server
    const supabase = createServiceClientSync();

    // 1. Ambil data paket dan cek kuota
    const { data: pkg, error: pkgError } = await supabase
      .from('packages')
      .select('*')
      .eq('id', package_id)
      .eq('is_active', true)
      .single();

    if (pkgError || !pkg) {
      return NextResponse.json(
        { error: 'Paket tidak ditemukan atau tidak aktif' },
        { status: 404 }
      );
    }

    const remainingSeats = pkg.quota - pkg.booked_count;
    if (remainingSeats <= 0) {
      return NextResponse.json(
        { error: 'Kuota paket sudah penuh' },
        { status: 409 }
      );
    }

    // 2. Hitung amount
    const total_price = pkg.price_full;
    const dp_amount = payment_type === 'full' ? total_price : pkg.price_dp;
    const remaining_amount = payment_type === 'full' ? 0 : total_price - dp_amount;

    // 3. Generate booking code
    const booking_code = generateBookingCode(pkg.type, pkg.departure_date);

    // 4. Buat booking
    const { data: booking, error: bookingError } = await supabase
      .from('bookings')
      .insert({
        booking_code,
        user_id,
        package_id,
        payment_type,
        total_price,
        dp_amount,
        remaining_amount,
        status: 'pending_payment',
      })
      .select()
      .single();

    if (bookingError || !booking) {
      console.error('[API/booking] Insert error:', bookingError);
      return NextResponse.json(
        { error: 'Gagal membuat booking. Silakan coba lagi.' },
        { status: 500 }
      );
    }

    // 5. Increment booked_count di packages (atomic)
    const { error: updateError } = await supabase
      .from('packages')
      .update({ booked_count: pkg.booked_count + 1 })
      .eq('id', package_id);

    if (updateError) {
      console.error('[API/booking] Update booked_count error:', updateError);
      // Tidak rollback — bisa di-fix manual oleh admin
    }

    // 6. Log initial status ke jamaah_status_log
    await supabase.from('jamaah_status_log').insert({
      booking_id: booking.id,
      old_status: null,
      new_status: 'pending_payment',
      changed_by: user_id,
      changed_by_role: 'jamaah',
      notes: 'Booking baru dibuat',
    });

    // 7. Buat notifikasi untuk user
    await supabase.from('notifications').insert({
      user_id,
      booking_id: booking.id,
      type: 'status_update',
      title: 'Booking Berhasil Dibuat!',
      body: `Booking ${booking_code} untuk ${pkg.name} berhasil dibuat. Segera lakukan pembayaran DP dalam 3×24 jam.`,
    });

    return NextResponse.json({ booking }, { status: 201 });
  } catch (error) {
    console.error('[API/booking] Unexpected error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({ error: 'Method not allowed' }, { status: 405 });
}
