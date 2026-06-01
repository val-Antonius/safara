'use client';

import { useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

/**
 * useRealtimeStatus — Subscribe Supabase Realtime untuk update live
 * Sesuai SystemRules.md §4.1 F11: update status tanpa refresh
 *
 * @param bookingId - ID booking yang di-watch
 * @param onStatusChange - Callback dipanggil saat status berubah
 */
export function useRealtimeStatus(
  bookingId: string | null,
  onStatusChange: (newStatus: string) => void
) {
  useEffect(() => {
    if (!bookingId) return;

    const supabase = createClient();

    const channel = supabase
      .channel(`booking-status-${bookingId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'bookings',
          filter: `id=eq.${bookingId}`,
        },
        (payload) => {
          const newStatus = (payload.new as { status: string }).status;
          if (newStatus) {
            onStatusChange(newStatus);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [bookingId, onStatusChange]);
}

/**
 * useRealtimeNotifications — Subscribe notifikasi live untuk user
 * @param userId - ID user yang di-watch
 * @param onNewNotification - Callback dipanggil saat ada notifikasi baru
 */
export function useRealtimeNotifications(
  userId: string | null,
  onNewNotification: () => void
) {
  useEffect(() => {
    if (!userId) return;

    const supabase = createClient();

    const channel = supabase
      .channel(`notifications-${userId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${userId}`,
        },
        () => {
          onNewNotification();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, onNewNotification]);
}
