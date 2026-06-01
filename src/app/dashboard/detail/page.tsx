'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { formatRupiah, formatDate, getRemainingSeats } from '@/lib/utils';
import type { Package, Booking } from '@/types';
import { Calendar, Clock, Hotel, Plane, ShieldCheck, Heart } from 'lucide-react';
import type { User as SupabaseUser } from '@supabase/supabase-js';

export default function BookingDetailPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const bookingMode = searchParams.get('booking'); // 'new'
  const packageId = searchParams.get('package_id');

  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [currentUser, setCurrentUser] = useState<SupabaseUser | null>(null);

  // States untuk data
  const [targetPackage, setTargetPackage] = useState<Package | null>(null);
  const [activeBooking, setActiveBooking] = useState<(Booking & { package: Package }) | null>(null);

  // Form states untuk booking baru
  const [paymentType, setPaymentType] = useState<'dp' | 'full'>('dp');

  useEffect(() => {
    const supabase = createClient();
    async function fetchData() {
      try {
        setLoading(true);
        setError(null);

        // 1. Ambil session user
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          router.push('/login');
          return;
        }
        setCurrentUser(user);

        // 2. Fetch data sesuai mode
        if (bookingMode === 'new' && packageId) {
          // Fetch paket target
          const { data: pkgData, error: pkgErr } = await supabase
            .from('packages')
            .select('*')
            .eq('id', packageId)
            .eq('is_active', true)
            .single();

          if (pkgErr || !pkgData) {
            setError('Paket tidak ditemukan atau tidak aktif.');
          } else {
            setTargetPackage(pkgData as Package);
          }
        } else {
          // Fetch booking aktif
          const { data: bookingData } = await supabase
            .from('bookings')
            .select('*, package:packages(*)')
            .eq('user_id', user.id)
            .not('status', 'in', '("completed","cancelled")')
            .order('booked_at', { ascending: false })
            .limit(1)
            .maybeSingle();

          if (bookingData) {
            setActiveBooking(bookingData as Booking & { package: Package });
          }
        }
      } catch (err) {
        console.error('[BookingDetail] Fetch error:', err);
        setError('Gagal memuat data. Silakan refresh halaman.');
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [bookingMode, packageId, router]);

  // Handle submit booking baru
  const handleCreateBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetPackage || !currentUser) return;

    setSubmitLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/booking', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          package_id: targetPackage.id,
          payment_type: paymentType,
          user_id: currentUser.id,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Gagal melakukan pemesanan.');
      }

      setSuccess(true);
      setTimeout(() => {
        router.push('/dashboard');
      }, 1500);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Terjadi kesalahan sistem. Silakan coba lagi.';
      setError(message);
      setSubmitLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-12)' }}>
        <div className="skeleton" style={{ width: '100%', maxWidth: '800px', height: '400px', borderRadius: 'var(--radius-lg)' }} />
      </div>
    );
  }

  // ============================================================
  // MODE: PEMESANAN BARU (CONFRIMATION PAGE)
  // ============================================================
  if (bookingMode === 'new' && targetPackage) {
    const isFullPay = paymentType === 'full';
    const amountToPay = isFullPay ? targetPackage.price_full : targetPackage.price_dp;
    const remainingSeats = getRemainingSeats(targetPackage.quota, targetPackage.booked_count);

    return (
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <h1 style={{ fontSize: 'var(--text-heading-xl)', fontWeight: 'var(--font-weight-bold)', color: 'var(--color-forest-800)', marginBottom: 'var(--space-2)' }}>
          Konfirmasi Pemesanan
        </h1>
        <p style={{ fontSize: 'var(--text-body-sm)', color: 'var(--color-text-muted)', marginBottom: 'var(--space-6)' }}>
          Silakan tinjau kembali detail paket perjalanan dan pilih metode pembayaran DP Anda.
        </p>

        {success ? (
          <div
            style={{
              background: 'var(--color-success-bg)',
              border: '1px solid var(--color-success-border)',
              borderRadius: 'var(--radius-lg)',
              padding: 'var(--space-8)',
              textAlign: 'center',
              color: 'var(--color-success-text)',
            }}
          >
            <h2 style={{ fontSize: 'var(--text-heading-md)', fontWeight: 'bold', marginBottom: 'var(--space-2)' }}>
              Pemesanan Berhasil Dibuat!
            </h2>
            <p>Anda akan dialihkan ke dashboard untuk petunjuk pembayaran...</p>
          </div>
        ) : (
          <form onSubmit={handleCreateBooking} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
            {error && (
              <div
                style={{
                  background: 'var(--color-urgent-bg)',
                  border: '1px solid var(--color-urgent-border)',
                  borderRadius: 'var(--radius-md)',
                  padding: 'var(--space-3) var(--space-4)',
                  fontSize: 'var(--text-body-sm)',
                  color: 'var(--color-urgent-text)',
                }}
              >
                {error}
              </div>
            )}

            {/* Package Summary Card */}
            <div className="widget-card">
              <div className="widget-card__header">
                <span className="widget-card__title">Paket Perjalanan</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
                <div>
                  <h3 style={{ fontSize: 'var(--text-heading-md)', fontWeight: 'bold', color: 'var(--color-forest-800)' }}>
                    {targetPackage.name}
                  </h3>
                  <p style={{ fontSize: 'var(--text-caption)', color: 'var(--color-text-muted)', marginTop: 'var(--space-1)' }}>
                    Kategori: {targetPackage.category.toUpperCase()} · Tipe: {targetPackage.type === 'umroh' ? 'Umroh' : 'Haji Khusus'}
                  </p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontSize: 'var(--text-heading-md)', fontWeight: 'bold', color: 'var(--color-forest-800)' }}>
                    {formatRupiah(targetPackage.price_full)}
                  </p>
                  <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>Harga Penuh</p>
                </div>
              </div>

              <div style={{ height: '1px', background: 'var(--color-border-light)', margin: 'var(--space-4) 0' }} />

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 'var(--space-4)', fontSize: 'var(--text-body-sm)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                  <Calendar size={16} style={{ color: 'var(--color-gold-500)' }} />
                  <span>Keberangkatan: {formatDate(targetPackage.departure_date)}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                  <Clock size={16} style={{ color: 'var(--color-gold-500)' }} />
                  <span>Durasi: {targetPackage.duration_days} Hari</span>
                </div>
              </div>
            </div>

            {/* Payment Selection Card */}
            <div className="widget-card">
              <div className="widget-card__header">
                <span className="widget-card__title">Opsi Pembayaran Awal</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 'var(--space-3)',
                    padding: 'var(--space-4)',
                    border: `1px solid ${paymentType === 'dp' ? 'var(--color-forest-500)' : 'var(--color-border-normal)'}`,
                    background: paymentType === 'dp' ? 'var(--color-forest-50)' : 'white',
                    borderRadius: 'var(--radius-md)',
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="radio"
                    name="paymentType"
                    checked={paymentType === 'dp'}
                    onChange={() => setPaymentType('dp')}
                    style={{ marginTop: '3px' }}
                  />
                  <div>
                    <span style={{ fontSize: 'var(--text-body-sm)', fontWeight: 'bold', color: 'var(--color-text-primary)' }}>
                      Bayar Down Payment (DP)
                    </span>
                    <p style={{ fontSize: 'var(--text-caption)', color: 'var(--color-text-secondary)', marginTop: 'var(--space-1)' }}>
                      Bayar uang muka terlebih dahulu sebesar <strong>{formatRupiah(targetPackage.price_dp)}</strong> ({targetPackage.dp_percentage}%). Pelunasan dilakukan paling lambat H-14 keberangkatan.
                    </p>
                  </div>
                </label>

                <label
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 'var(--space-3)',
                    padding: 'var(--space-4)',
                    border: `1px solid ${paymentType === 'full' ? 'var(--color-forest-500)' : 'var(--color-border-normal)'}`,
                    background: paymentType === 'full' ? 'var(--color-forest-50)' : 'white',
                    borderRadius: 'var(--radius-md)',
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="radio"
                    name="paymentType"
                    checked={paymentType === 'full'}
                    onChange={() => setPaymentType('full')}
                    style={{ marginTop: '3px' }}
                  />
                  <div>
                    <span style={{ fontSize: 'var(--text-body-sm)', fontWeight: 'bold', color: 'var(--color-text-primary)' }}>
                      Bayar Penuh (Full Payment)
                    </span>
                    <p style={{ fontSize: 'var(--text-caption)', color: 'var(--color-text-secondary)', marginTop: 'var(--space-1)' }}>
                      Bayar penuh sebesar <strong>{formatRupiah(targetPackage.price_full)}</strong> langsung di awal pemesanan.
                    </p>
                  </div>
                </label>
              </div>
            </div>

            {/* Booking Summary & Submit */}
            <div className="widget-card" style={{ borderTop: '3px solid var(--color-gold-500)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
                <span style={{ fontSize: 'var(--text-body-sm)', color: 'var(--color-text-muted)' }}>Jumlah yang harus dibayar sekarang:</span>
                <span style={{ fontSize: 'var(--text-heading-xl)', fontWeight: 'bold', color: 'var(--color-forest-800)' }}>
                  {formatRupiah(amountToPay)}
                </span>
              </div>

              <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="btn btn--dashboard-outline"
                  style={{ flex: 1 }}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitLoading || remainingSeats <= 0}
                  className="btn btn--dashboard-primary"
                  style={{ flex: 2 }}
                >
                  {submitLoading ? 'Memproses...' : 'Konfirmasi & Buat Pemesanan'}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    );
  }

  // ============================================================
  // MODE: DETAIL PAKET AKTIF (VIEWING ACTIVE BOOKED PACKAGE)
  // ============================================================
  if (activeBooking) {
    const pkg = activeBooking.package;
    return (
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <div style={{ marginBottom: 'var(--space-6)' }}>
          <h1 style={{ fontSize: 'var(--text-heading-xl)', fontWeight: 'var(--font-weight-bold)', color: 'var(--color-forest-800)', marginBottom: 'var(--space-2)' }}>
            Detail Paket Perjalanan Saya
          </h1>
          <p style={{ fontSize: 'var(--text-body-sm)', color: 'var(--color-text-muted)' }}>
            Informasi lengkap mengenai perjalanan ibadah aktif Anda.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
          {/* Package Details */}
          <div className="widget-card">
            <div className="widget-card__header">
              <span className="widget-card__title">Paket Perjalanan</span>
            </div>
            <h2 style={{ fontSize: 'var(--text-heading-lg)', fontWeight: 'bold', color: 'var(--color-forest-800)', marginBottom: 'var(--space-2)' }}>
              {pkg.name}
            </h2>
            <p style={{ fontSize: 'var(--text-body-sm)', color: 'var(--color-text-secondary)', lineHeight: 'var(--line-height-relaxed)', marginBottom: 'var(--space-4)' }}>
              {pkg.description || 'Nikmati perjalanan ibadah yang amanah, nyaman dan khusyuk bersama Safara.'}
            </p>

            <div style={{ height: '1px', background: 'var(--color-border-light)', margin: 'var(--space-4) 0' }} />

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 'var(--space-4)', fontSize: 'var(--text-body-sm)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                <Calendar size={18} style={{ color: 'var(--color-gold-500)', flexShrink: 0 }} />
                <div>
                  <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>Tanggal Keberangkatan</p>
                  <p style={{ fontWeight: 'var(--font-weight-medium)' }}>{formatDate(pkg.departure_date)}</p>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                <Clock size={18} style={{ color: 'var(--color-gold-500)', flexShrink: 0 }} />
                <div>
                  <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>Durasi Perjalanan</p>
                  <p style={{ fontWeight: 'var(--font-weight-medium)' }}>{pkg.duration_days} Hari</p>
                </div>
              </div>
              {pkg.airline && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                  <Plane size={18} style={{ color: 'var(--color-gold-500)', flexShrink: 0 }} />
                  <div>
                    <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>Maskapai Penerbangan</p>
                    <p style={{ fontWeight: 'var(--font-weight-medium)' }}>{pkg.airline}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Hotel Info */}
          <div className="widget-card">
            <div className="widget-card__header">
              <span className="widget-card__title">Akomodasi Hotel</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 'var(--space-4)' }}>
              {pkg.hotel_makkah && (
                <div style={{ display: 'flex', gap: 'var(--space-3)', padding: 'var(--space-4)', border: '1px solid var(--color-border-normal)', borderRadius: 'var(--radius-md)' }}>
                  <Hotel size={24} style={{ color: 'var(--color-gold-500)', flexShrink: 0 }} />
                  <div>
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Hotel Makkah</span>
                    <h4 style={{ fontSize: 'var(--text-body-sm)', fontWeight: 'bold', color: 'var(--color-forest-800)', marginTop: 'var(--space-1)' }}>{pkg.hotel_makkah}</h4>
                  </div>
                </div>
              )}
              {pkg.hotel_madinah && (
                <div style={{ display: 'flex', gap: 'var(--space-3)', padding: 'var(--space-4)', border: '1px solid var(--color-border-normal)', borderRadius: 'var(--radius-md)' }}>
                  <Hotel size={24} style={{ color: 'var(--color-gold-500)', flexShrink: 0 }} />
                  <div>
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Hotel Madinah</span>
                    <h4 style={{ fontSize: 'var(--text-body-sm)', fontWeight: 'bold', color: 'var(--color-forest-800)', marginTop: 'var(--space-1)' }}>{pkg.hotel_madinah}</h4>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Inclusions */}
          <div className="widget-card">
            <div className="widget-card__header">
              <span className="widget-card__title">Layanan & Fasilitas Termasuk</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 'var(--space-3)', fontSize: 'var(--text-body-sm)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                <ShieldCheck size={16} style={{ color: 'var(--color-success-icon)' }} />
                <span>Visa Umroh/Haji Terbit</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                <ShieldCheck size={16} style={{ color: 'var(--color-success-icon)' }} />
                <span>Vaksinasi Meningitis</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                <ShieldCheck size={16} style={{ color: 'var(--color-success-icon)' }} />
                <span>Bimbingan Muthawwif Profesional</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                <ShieldCheck size={16} style={{ color: 'var(--color-success-icon)' }} />
                <span>Perlengkapan Ibadah Lengkap</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ============================================================
  // DEFAULT: BELUM ADA BOOKING AKTIF & BUKAN MEMBUAT BOOKING BARU
  // ============================================================
  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'center', padding: 'var(--space-12)' }}>
      <div className="widget-card">
        <Heart size={48} style={{ color: 'var(--color-gold-500)', marginBottom: 'var(--space-4)' }} />
        <h2 style={{ fontSize: 'var(--text-heading-md)', fontWeight: 'bold', color: 'var(--color-forest-800)', marginBottom: 'var(--space-2)' }}>
          Belum Ada Paket Aktif
        </h2>
        <p style={{ fontSize: 'var(--text-body-sm)', color: 'var(--color-text-muted)', marginBottom: 'var(--space-6)', maxWidth: '400px', margin: '0 auto var(--space-6)' }}>
          Silakan pilih paket perjalanan ibadah Anda terlebih dahulu di halaman utama Safara.
        </p>
        <Link href="/#paket" className="btn btn--dashboard-primary">
          Cari Paket Perjalanan
        </Link>
      </div>
    </div>
  );
}
