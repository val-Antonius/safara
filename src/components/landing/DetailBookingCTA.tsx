'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useBookingIntent } from '@/hooks/useBookingIntent';
import { generateWAUrl } from '@/lib/utils';

interface DetailBookingCTAProps {
  packageId: string;
  departureDate: string;
  packageType: 'umroh' | 'haji_khusus';
  packageName: string;
  remainingSeats: number;
}

export function DetailBookingCTA({
  packageId,
  departureDate,
  packageType,
  packageName,
  remainingSeats,
}: DetailBookingCTAProps) {
  const router = useRouter();
  const { saveBookingIntent } = useBookingIntent();
  const [loading, setLoading] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    async function checkUserSession() {
      try {
        const supabase = createClient();
        const { data: { session } } = await supabase.auth.getSession();
        setIsLoggedIn(!!session);
      } catch (err) {
        console.error('[DetailBookingCTA] Error checking session:', err);
      }
    }
    checkUserSession();
  }, []);

  const handleBooking = async () => {
    if (remainingSeats <= 0) return;
    setLoading(true);

    try {
      if (isLoggedIn) {
        // Jika sudah login, langsung arahkan ke halaman booking baru di dashboard
        const params = new URLSearchParams({
          booking: 'new',
          package_id: packageId,
        });
        router.push(`/dashboard/detail?${params.toString()}`);
      } else {
        // Jika guest, simpan booking intent dan arahkan ke login
        saveBookingIntent(packageId, departureDate);
        router.push('/login');
      }
    } catch (err) {
      console.error('[DetailBookingCTA] Booking action failed:', err);
      setLoading(false);
    }
  };

  const handleWhatsApp = () => {
    const waUrl = generateWAUrl(packageName);
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  if (packageType === 'haji_khusus') {
    return (
      <button
        onClick={handleWhatsApp}
        className="btn btn--primary"
        style={{ width: '100%', padding: '0.875rem', borderRadius: 'var(--radius-md)' }}
      >
        Hubungi CS / Daftar Minat
      </button>
    );
  }

  return (
    <button
      onClick={handleBooking}
      disabled={remainingSeats <= 0 || loading}
      className="btn btn--primary"
      style={{
        width: '100%',
        padding: '0.875rem',
        borderRadius: 'var(--radius-md)',
        background: remainingSeats <= 0 ? 'var(--color-text-disabled)' : 'var(--color-gold-500)',
        color: remainingSeats <= 0 ? 'var(--color-text-inverse)' : 'var(--color-forest-800)',
      }}
    >
      {loading ? (
        'Memproses...'
      ) : remainingSeats <= 0 ? (
        'Kuota Habis'
      ) : (
        'Booking Sekarang'
      )}
    </button>
  );
}
