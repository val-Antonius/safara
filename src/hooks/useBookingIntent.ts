/**
 * useBookingIntent — Hook untuk mengelola booking intent di localStorage
 * Sesuai SystemRules.md §4.1 F2
 *
 * Flow:
 * 1. User klik "Booking" tanpa login → saveBookingIntent(packageId, departureDate)
 * 2. Redirect ke /login atau /signup
 * 3. Setelah auth → getBookingIntent() → redirect ke halaman konfirmasi
 * 4. clearBookingIntent() setelah intent dikonsumsi
 */

import type { BookingIntent } from '@/types';

const STORAGE_KEY = 'booking_intent';
const INTENT_TTL_MS = 30 * 60 * 1000; // 30 menit

export function useBookingIntent() {
  function saveBookingIntent(packageId: string, departureDate: string): void {
    if (typeof window === 'undefined') return;

    const intent: BookingIntent = {
      package_id: packageId,
      departure_date: departureDate,
      timestamp: Date.now(),
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(intent));
  }

  function getBookingIntent(): BookingIntent | null {
    if (typeof window === 'undefined') return null;

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;

      const intent = JSON.parse(raw) as BookingIntent;

      // Cek apakah intent sudah kadaluarsa (>30 menit)
      if (Date.now() - intent.timestamp > INTENT_TTL_MS) {
        clearBookingIntent();
        return null;
      }

      return intent;
    } catch {
      clearBookingIntent();
      return null;
    }
  }

  function clearBookingIntent(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(STORAGE_KEY);
  }

  function hasBookingIntent(): boolean {
    return getBookingIntent() !== null;
  }

  /**
   * Buat redirect URL setelah auth berhasil.
   * Jika ada intent → ke halaman konfirmasi paket
   * Jika tidak ada → ke dashboard
   */
  function getPostAuthRedirectUrl(): string {
    const intent = getBookingIntent();
    if (!intent) return '/dashboard';

    const params = new URLSearchParams({
      booking: 'new',
      package_id: intent.package_id,
    });

    return `/dashboard/detail?${params.toString()}`;
  }

  return {
    saveBookingIntent,
    getBookingIntent,
    clearBookingIntent,
    hasBookingIntent,
    getPostAuthRedirectUrl,
  };
}
