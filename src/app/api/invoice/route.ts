/**
 * GET /api/invoice?booking_id=xxx
 * Generate invoice PDF menggunakan react-pdf
 * Sesuai SystemRules.md §4.1 F10
 */
import { NextRequest, NextResponse } from 'next/server';
import { createServiceClientSync } from '@/lib/supabase/server';
import { formatRupiah, formatDate } from '@/lib/utils';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const booking_id = searchParams.get('booking_id');

  if (!booking_id) {
    return NextResponse.json({ error: 'booking_id diperlukan' }, { status: 400 });
  }

  const supabase = createServiceClientSync();

  const { data: booking, error } = await supabase
    .from('bookings')
    .select(`
      *,
      user:users(full_name, email, phone),
      package:packages(name, type, category, departure_date, return_date, duration_days, hotel_makkah, hotel_madinah, airline),
      payments(*)
    `)
    .eq('id', booking_id)
    .single();

  if (error || !booking) {
    return NextResponse.json({ error: 'Booking tidak ditemukan' }, { status: 404 });
  }

  // Generate HTML invoice (react-pdf bisa digunakan client-side)
  // Untuk MVP: return HTML yang bisa di-print sebagai PDF
  const html = generateInvoiceHtml(booking as Parameters<typeof generateInvoiceHtml>[0]);

  return new NextResponse(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

interface InvoiceBooking {
  booking_code: string;
  booked_at: string;
  payment_type: string;
  total_price: number;
  dp_amount: number;
  remaining_amount: number;
  status: string;
  user: { full_name: string; email: string; phone?: string } | null;
  package: {
    name: string;
    type: string;
    category: string;
    departure_date: string;
    return_date: string;
    duration_days: number;
    hotel_makkah?: string;
    hotel_madinah?: string;
    airline?: string;
  } | null;
  payments: Array<{ amount: number; status: string; payment_type: string; created_at: string }>;
}

function generateInvoiceHtml(booking: InvoiceBooking): string {
  const verifiedPayments = booking.payments.filter((p) => p.status === 'verified');
  const totalPaid = verifiedPayments.reduce((sum, p) => sum + p.amount, 0);

  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Invoice ${booking.booking_code} — Safara</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'Inter', sans-serif; color: #1A2A1E; background: #fff; padding: 40px; }
  .header { display: flex; justify-content: space-between; align-items: flex-start; padding-bottom: 24px; border-bottom: 2px solid #2D5A3D; margin-bottom: 24px; }
  .brand { font-size: 28px; font-weight: 700; color: #2D5A3D; }
  .brand em { color: #C4A35A; font-style: italic; }
  .invoice-info { text-align: right; }
  .invoice-title { font-size: 24px; font-weight: 700; color: #2D5A3D; }
  .invoice-sub { font-size: 12px; color: #6B7E71; margin-top: 4px; }
  .section { margin-bottom: 24px; }
  .section-title { font-size: 11px; font-weight: 600; color: #6B7E71; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 12px; }
  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .info-block p { font-size: 13px; color: #1A2A1E; margin-bottom: 4px; }
  .info-block .label { font-size: 11px; color: #6B7E71; }
  table { width: 100%; border-collapse: collapse; }
  th { font-size: 11px; font-weight: 600; color: #6B7E71; text-transform: uppercase; letter-spacing: 0.05em; padding: 8px 12px; background: #F2EEE4; text-align: left; }
  td { font-size: 13px; padding: 10px 12px; border-bottom: 1px solid #E8DFC8; }
  .amount { font-weight: 600; }
  .total-row { background: #2D5A3D; color: white; }
  .total-row td { color: white; font-weight: 700; font-size: 15px; border: none; }
  .footer { margin-top: 40px; padding-top: 24px; border-top: 1px solid #E8DFC8; display: flex; justify-content: space-between; align-items: flex-end; }
  .footer-note { font-size: 11px; color: #6B7E71; line-height: 1.6; }
  .status-badge { display: inline-block; padding: 3px 10px; border-radius: 100px; font-size: 11px; font-weight: 600; background: #D4EDDA; color: #1A5C2C; }
  @media print { body { padding: 20px; } }
</style>
</head>
<body>
  <div class="header">
    <div class="brand">Sa<em>fara</em></div>
    <div class="invoice-info">
      <div class="invoice-title">INVOICE</div>
      <div class="invoice-sub">${booking.booking_code}</div>
      <div class="invoice-sub">Diterbitkan: ${formatDate(booking.booked_at)}</div>
    </div>
  </div>

  <div class="grid-2" style="margin-bottom: 24px;">
    <div>
      <div class="section-title">Jemaah</div>
      <div class="info-block">
        <p><strong>${booking.user?.full_name ?? '-'}</strong></p>
        <p class="label">${booking.user?.email ?? '-'}</p>
        ${booking.user?.phone ? `<p class="label">${booking.user.phone}</p>` : ''}
      </div>
    </div>
    <div>
      <div class="section-title">Detail Paket</div>
      <div class="info-block">
        <p><strong>${booking.package?.name ?? '-'}</strong></p>
        <p class="label">Keberangkatan: ${booking.package?.departure_date ? formatDate(booking.package.departure_date) : '-'}</p>
        <p class="label">Kepulangan: ${booking.package?.return_date ? formatDate(booking.package.return_date) : '-'}</p>
        ${booking.package?.airline ? `<p class="label">Maskapai: ${booking.package.airline}</p>` : ''}
        ${booking.package?.hotel_makkah ? `<p class="label">Hotel Makkah: ${booking.package.hotel_makkah}</p>` : ''}
        ${booking.package?.hotel_madinah ? `<p class="label">Hotel Madinah: ${booking.package.hotel_madinah}</p>` : ''}
      </div>
    </div>
  </div>

  <div class="section">
    <div class="section-title">Rincian Pembayaran</div>
    <table>
      <thead>
        <tr>
          <th>Keterangan</th>
          <th style="text-align: right;">Jumlah</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Total Harga Paket</td>
          <td class="amount" style="text-align: right;">${formatRupiah(booking.total_price)}</td>
        </tr>
        <tr>
          <td>
            ${booking.payment_type === 'dp' ? `Down Payment (DP)` : 'Pembayaran Penuh'}
            <span class="status-badge" style="margin-left: 8px;">${totalPaid > 0 ? 'Sudah Dibayar' : 'Belum Dibayar'}</span>
          </td>
          <td class="amount" style="text-align: right; color: #1A5C2C;">${formatRupiah(booking.dp_amount)}</td>
        </tr>
        ${booking.remaining_amount > 0 ? `
        <tr>
          <td>Sisa Pembayaran (Pelunasan)</td>
          <td class="amount" style="text-align: right; color: #8B5E00;">${formatRupiah(booking.remaining_amount)}</td>
        </tr>
        ` : ''}
      </tbody>
      <tfoot>
        <tr class="total-row">
          <td>Total</td>
          <td style="text-align: right;">${formatRupiah(booking.total_price)}</td>
        </tr>
      </tfoot>
    </table>
  </div>

  <div class="footer">
    <div class="footer-note">
      <p>Safara — Penyelenggara Perjalanan Ibadah Umroh & Haji Khusus</p>
      <p>Terdaftar & Berizin Kemenag RI · info@safara.com · +62 813-8916-8818</p>
    </div>
    <div style="text-align: right;">
      <p style="font-size: 11px; color: #6B7E71; margin-bottom: 4px;">Status</p>
      <span class="status-badge">${booking.status}</span>
    </div>
  </div>

  <script>
    // Auto-print jika dibuka langsung
    // window.onload = () => window.print();
  </script>
</body>
</html>`;
}
